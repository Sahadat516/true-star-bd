# Theme Token Model

The theme configuration follows a mapping structure to ensure design consistency and reuse.

1. **Tokens (The Primitives)**
   Define raw values.
   `Token: { ref: 'color.blue.500', value: '#3b82f6' }`

2. **Variables (The Semantic Layer)**
   Map semantic usage to Tokens.
   `Variable: { ref: 'primary.button.bg', mappedToken: 'color.blue.500' }`

This allows a seller to easily change `'color.blue.500'` to `#ff0000` globally, or re-map `'primary.button.bg'` to a different token entirely, guaranteeing safe UI updates without writing CSS.
