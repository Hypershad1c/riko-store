export function ThemeScript() {
  const scriptContent = '(function() {\n' +
    '  try {\n' +
    '    var theme = localStorage.getItem(\'theme\');\n' +
    '    var prefersDark = window.matchMedia(\'(prefers-color-scheme: dark)\').matches;\n' +
    '    var initial = theme || (prefersDark ? \'dark\' : \'light\');\n' +
    '    document.documentElement.classList.toggle(\'dark\', initial === \'dark\');\n' +
    '    document.documentElement.classList.toggle(\'light\', initial === \'light\');\n' +
    '  } catch (e) {}\n' +
    '})();';
    
  return (
    <script
      dangerouslySetInnerHTML={{ __html: scriptContent }}
    />
  );
}