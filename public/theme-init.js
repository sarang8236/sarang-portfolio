(function () {
        try {
          if (location.pathname.replace(/\/$/, '') === '/admin') return;
          var theme = null;
          try { theme = localStorage.getItem('sw-theme'); } catch (e) {}
          if (theme !== 'light' && theme !== 'dark') {
            theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
          }
          document.documentElement.setAttribute('data-theme', theme);
          if (theme === 'light') {
            var meta = document.querySelector('meta[name="theme-color"]');
            if (meta) meta.setAttribute('content', '#f1f5f3');
          }
        } catch (e) {}
      })();
