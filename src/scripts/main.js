// Copy to clipboard functionality
document.addEventListener('DOMContentLoaded', () => {
  // Add copy buttons to all code blocks
  document.querySelectorAll('.code-block').forEach(block => {
    const copyBtn = block.querySelector('.copy-btn');
    const code = block.querySelector('code');

    if (copyBtn && code) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          copyBtn.textContent = 'Copied!';
          copyBtn.classList.add('copied');

          setTimeout(() => {
            copyBtn.textContent = 'Copy';
            copyBtn.classList.remove('copied');
          }, 2000);
        } catch (err) {
          console.error('Failed to copy:', err);
        }
      });
    }
  });

  // Set active nav link based on current path
  const currentPath = window.location.pathname;
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath ||
        (currentPath === '/' && href === '/') ||
        (currentPath.endsWith('/index.html') && href === currentPath.replace('/index.html', '/'))) {
      link.classList.add('active');
    }
  });

  // Close mobile menu when clicking a link
  document.querySelectorAll('.sidebar .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      document.querySelector('.sidebar').classList.remove('open');
    });
  });

  // Close mobile menu when clicking outside
  document.addEventListener('click', (e) => {
    const sidebar = document.querySelector('.sidebar');
    const menuBtn = document.querySelector('.mobile-menu-btn');

    if (sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) &&
        !menuBtn.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });
});

// Re-highlight code after Prism loads
if (typeof Prism !== 'undefined') {
  Prism.highlightAll();
}
