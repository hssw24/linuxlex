//<script>
  class CodeBox extends HTMLElement {
    connectedCallback() {
      const codeText = this.textContent.trim();
      const lang = (this.getAttribute('lang') || 'Code').toLowerCase();
      const shadow = this.attachShadow({ mode: 'open' });

      shadow.innerHTML = `
        <style>
          :host { display: block; margin: 1.2em 0; font-family: system-ui, -apple-system, sans-serif; }
          .wrapper { background: #282c34; color: #abb2bf; border-radius: 8px; overflow: hidden; border: 1px solid #3e4451; }
          .header { display: flex; justify-content: space-between; align-items: center; background: #21252b; padding: 6px 14px; font-size: 12px; color: yellow; /*#9da5b4;*/ border-bottom: 1px solid #3e4451; text-transform: uppercase; letter-spacing: 0.5px; }
          button { background: #3e4451; color: #fff; border: 1px solid #525866; border-radius: 4px; padding: 4px 10px; font-size: 12px; cursor: pointer; transition: 0.2s; text-transform: none; letter-spacing: normal; }
          button:hover { background: #4b5263; }
          button.copied { background: #2e7d32; border-color: #4caf50; }
          pre { margin: 0; overflow-x: auto; }
          code { display: block; padding: 14px; font-family: 'Fira Code', Consolas, Monaco, monospace; font-size: 14px; line-height: 1.5; }
          /*5c6370*/
          /* Atom One Dark Farben */
          .c { color: grey; font-style: italic; } /* Kommentare */
          .s { color: #98c379; } /* Strings */
          .k { color: #c678dd; } /* Keywords */
          .n { color: #d19a66; } /* Zahlen & Booleans */
          .t { color: #e06c75; } /* HTML-Tags */
          .a { color: #d19a66; } /* HTML-Attribute */
          .f { color: #61aeee; } /* Funktionen */
        </style>
        <div class="wrapper">
          <div class="header">
            <span>${this.getAttribute('lang') || 'Code'}</span>
            <button type="button">Kopieren</button>
          </div>
          <pre><code></code></pre>
        </div>
      `;

      const codeEl = shadow.querySelector('code');
      codeEl.innerHTML = this.highlight(codeText, lang);

      const btn = shadow.querySelector('button');
      btn.addEventListener('click', () => {
        navigator.clipboard.writeText(codeText).then(() => {
          btn.textContent = 'Kopiert!';
          btn.classList.add('copied');
          setTimeout(() => {
            btn.textContent = 'Kopieren';
            btn.classList.remove('copied');
          }, 2000);
        });
      });
    }

    highlight(code, lang) {
      // HTML-Sonderzeichen sicher maskieren
      let esc = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      if (lang === 'html' || lang === 'xml') {
        return esc
          .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="c">$1</span>')
          .replace(/(&lt;\/?)([a-zA-Z0-9-]+)(.*?)(&gt;)/g, (_, open, tag, attrs, close) => {
            const coloredAttrs = attrs.replace(/([a-zA-Z0-9-]+)=(".*?"|'.*?')/g, '<span class="a">$1</span>=<span class="s">$2</span>');
            return `${open}<span class="t">${tag}</span>${coloredAttrs}${close}`;
          });
      }

      // Standard-Tokenizer für JS, TS, CSS, JSON, Python, Bash
      const tokenRegex = /(\/\/.*$|\/\*[\s\S]*?\*\/|#.*$)|(["'`])(?:\\.|(?!\2)[^\\])*\2|\b(const|let|var|function|return|if|else|for|while|async|await|class|import|export|from|new|try|catch|def|print)\b|\b(true|false|null|undefined|\d+)\b|\b([a-zA-Z_]\w*)(?=\s*\()/gm;

      return esc.replace(tokenRegex, (match, comment, quote, keyword, num, func) => {
        if (comment) return `<span class="c">${match}</span>`;
        if (quote) return `<span class="s">${match}</span>`;
        if (keyword) return `<span class="k">${match}</span>`;
        if (num) return `<span class="n">${match}</span>`;
        if (func) return `<span class="f">${match}</span>`;
        return match;
      });
    }
  }
  customElements.define('code-box', CodeBox);
//</script>
