/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {setupPlayback} from './src/features/audio';

setupPlayback();
AppRegistry.registerComponent(appName, () => App);
