/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dypiu: {
          navy: {
            DEFAULT: '#123A63',
            50: '#F0F5FA',
            100: '#DCE7F3',
            200: '#B4CCE4',
            300: '#83A8D0',
            400: '#4F80B9',
            500: '#2A5D96',
            600: '#123A63',
            700: '#0E2E4F',
            800: '#0B233D',
            900: '#07182B',
          },
          teal: {
            DEFAULT: '#007D82',
            50: '#E6F8F9',
            100: '#C2EFF1',
            200: '#8AE0E3',
            300: '#46CCD2',
            400: '#16A6B6',
            500: '#007D82',
            600: '#00656A',
            700: '#004F53',
            800: '#003A3D',
            900: '#002527',
          },
          cyan: {
            DEFAULT: '#16A6B6',
            light: '#E6F8FA',
          },
          green: {
            DEFAULT: '#279B63',
            50: '#EDFAF2',
            100: '#D3F4E0',
            500: '#279B63',
            600: '#208152',
            700: '#196741',
          },
          orange: {
            DEFAULT: '#E8892E',
            50: '#FDF6ED',
            100: '#FBECD5',
            500: '#E8892E',
            600: '#D07218',
            700: '#A7580E',
          },
          dark: '#172033',
          muted: '#5F6B7A',
          bg: '#F7F9FC',
          surface: '#FFFFFF',
          border: '#DCE3EA',
          borderLight: '#EDF2F7',
          status: {
            success: '#228B5A',
            warning: '#C98A11',
            danger: '#C94949',
            info: '#2579B8',
          }
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Merriweather', 'Georgia', 'serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(18, 58, 99, 0.05), 0 1px 2px -1px rgba(18, 58, 99, 0.05)',
        'card': '0 4px 12px 0 rgba(18, 58, 99, 0.06)',
        'elevated': '0 10px 25px -3px rgba(18, 58, 99, 0.08), 0 4px 6px -4px rgba(18, 58, 99, 0.04)',
      },
      borderRadius: {
        'xs': '4px',
        'sm': '6px',
        'md': '8px',
        'lg': '10px',
        'xl': '12px',
      }
    },
  },
  plugins: [],
}
