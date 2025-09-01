export function ThemeScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          try {
            var theme = localStorage.getItem('reflectai-ui-theme') || 'light'
            var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
            var isDark = theme === 'dark' || (theme === 'system' && systemDark)
            
            document.documentElement.classList.remove('light', 'dark')
            document.documentElement.classList.add(isDark ? 'dark' : 'light')
          } catch (e) {}
        `,
      }}
    />
  )
}