import forms from '@tailwindcss/forms'

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  plugins: [forms],
  ...{
  "darkMode": "class",
  "theme": {
    "extend": {
      "colors": {
        "primary": "#3045F0",
        "pressed": "#2031C1",
        "charcoal": "#131A31",
        "text-secondary": "#536078",
        "soft-blue": "#E8EDFF",
        "mint": "#CBF7E5",
        "soft-lilac": "#EEE8FF",
        "soft-butter": "#FFF2CA",
        "line": "#DFE5F3",
        "light-primary": "#3045F0",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#E8EDFF",
        "light-on-primary-container": "#131A31",
        "light-secondary": "#536078",
        "light-on-secondary": "#FFFFFF",
        "light-secondary-container": "#EEE8FF",
        "light-on-secondary-container": "#131A31",
        "light-tertiary": "#0D5C43",
        "light-on-tertiary": "#FFFFFF",
        "light-tertiary-container": "#CBF7E5",
        "light-on-tertiary-container": "#063827",
        "light-error": "#C62828",
        "light-on-error": "#FFFFFF",
        "light-error-container": "#FFE8E8",
        "light-on-error-container": "#5F0A0A",
        "light-success": "#0D5C43",
        "light-on-success": "#FFFFFF",
        "light-success-container": "#CBF7E5",
        "light-on-success-container": "#063827",
        "light-warning": "#7A5200",
        "light-on-warning": "#FFFFFF",
        "light-warning-container": "#FFF2CA",
        "light-on-warning-container": "#332100",
        "light-background": "#F2F5FE",
        "light-on-background": "#131A31",
        "light-surface": "#FFFFFF",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#F7F9FF",
        "light-surface-container": "#E8EDFF",
        "light-surface-container-high": "#DFE5F3",
        "light-on-surface": "#131A31",
        "light-on-surface-variant": "#536078",
        "light-outline": "#536078",
        "light-outline-variant": "#DFE5F3",
        "light-inverse-surface": "#131A31",
        "light-inverse-on-surface": "#FFFFFF"
      },
      "borderRadius": {
        "none": "0px",
        "sm": "8px",
        "DEFAULT": "12px",
        "md": "16px",
        "lg": "20px",
        "xl": "24px",
        "full": "9999px"
      },
      "spacing": {
        "xs": "4px",
        "sm": "8px",
        "md": "16px",
        "lg": "24px",
        "xl": "32px",
        "2xl": "48px",
        "nav-width": "232px",
        "context-width": "320px"
      },
      "fontFamily": {
        "display": [
          "\"Bricolage Grotesque Variable\"",
          "sans-serif"
        ],
        "headline": [
          "\"Bricolage Grotesque Variable\"",
          "sans-serif"
        ],
        "utterance": [
          "\"Inter Variable\"",
          "sans-serif"
        ],
        "title": [
          "\"Inter Variable\"",
          "sans-serif"
        ],
        "body": [
          "\"Inter Variable\"",
          "sans-serif"
        ],
        "label": [
          "\"Inter Variable\"",
          "sans-serif"
        ],
        "mono": [
          "\"JetBrains Mono Variable\"",
          "monospace"
        ]
      },
      "fontSize": {
        "display-lg": [
          "36px",
          {
            "lineHeight": "44px",
            "letterSpacing": "-0.6px",
            "fontWeight": "700"
          }
        ],
        "display-lg-mobile": [
          "28px",
          {
            "lineHeight": "34px",
            "letterSpacing": "-0.4px",
            "fontWeight": "700"
          }
        ],
        "headline-md": [
          "24px",
          {
            "lineHeight": "32px",
            "letterSpacing": "-0.3px",
            "fontWeight": "700"
          }
        ],
        "headline-sm": [
          "20px",
          {
            "lineHeight": "28px",
            "letterSpacing": "-0.2px",
            "fontWeight": "700"
          }
        ],
        "utterance-lg": [
          "20px",
          {
            "lineHeight": "30px",
            "letterSpacing": "-0.1px",
            "fontWeight": "500"
          }
        ],
        "utterance-lg-mobile": [
          "18px",
          {
            "lineHeight": "28px",
            "letterSpacing": "-0.1px",
            "fontWeight": "500"
          }
        ],
        "title-md": [
          "16px",
          {
            "lineHeight": "24px",
            "letterSpacing": "-0.1px",
            "fontWeight": "600"
          }
        ],
        "title-sm": [
          "14px",
          {
            "lineHeight": "20px",
            "letterSpacing": "0px",
            "fontWeight": "600"
          }
        ],
        "body-lg": [
          "16px",
          {
            "lineHeight": "24px",
            "letterSpacing": "0px",
            "fontWeight": "400"
          }
        ],
        "body-md": [
          "14px",
          {
            "lineHeight": "22px",
            "letterSpacing": "0px",
            "fontWeight": "400"
          }
        ],
        "label-lg": [
          "14px",
          {
            "lineHeight": "20px",
            "letterSpacing": "0px",
            "fontWeight": "600"
          }
        ],
        "label-sm": [
          "12px",
          {
            "lineHeight": "16px",
            "letterSpacing": "0.1px",
            "fontWeight": "500"
          }
        ],
        "mono-sm": [
          "12px",
          {
            "lineHeight": "16px",
            "letterSpacing": "0.1px",
            "fontWeight": "500"
          }
        ]
      },
      "transitionDuration": {
        "state-change": "120ms",
        "drawer-toggle": "200ms"
      },
      "transitionDelay": {
        "state-change": "0ms",
        "drawer-toggle": "0ms"
      },
      "transitionTimingFunction": {
        "state-change": "ease-out",
        "drawer-toggle": "cubic-bezier(0.2, 0, 0, 1)"
      }
    }
  }
}
}
