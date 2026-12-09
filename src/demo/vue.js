import { createApp } from 'vue';
import VueDemo from './VueDemo.vue';
import VueDialogDemo from './VueDialogDemo.vue';
import '../../assets/styles/vue-demo.css';
import '../../assets/styles/vue-workspace.css';

const component = location.pathname.endsWith('/vue-dialog.html') ? VueDialogDemo : VueDemo;
const app = createApp(component);
app.mount('#app');
window.addEventListener('pagehide', () => app.unmount(), { once: true });
