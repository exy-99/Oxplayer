/** @format */

import React from 'react';
import {ThemeProvider} from './src/core/theme/ThemeContext';
import {DebugPlayerScreen} from './src/ui/variants/default/screens/DebugPlayerScreen';

function App(): React.JSX.Element {
  return (
    <ThemeProvider>
      <DebugPlayerScreen />
    </ThemeProvider>
  );
}

export default App;
