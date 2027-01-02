import {initializeTheme,bindTheme} from './theme.js';
import {loadComponents,initializeProfile} from './components.js';
import {initializeNavigation} from './navigation.js';
import {initializeAnimations} from './animations.js';
import {initializeQuality} from './quality-r7.js';
function safe(fn){try{return fn();}catch(error){console.warn('Optional website enhancement:',error);}}
safe(initializeTheme);
async function start(){
 // R7 embeds a complete shell in the HTML. Legacy pages retain component support.
 if(document.querySelector('[data-component]'))await loadComponents();
 safe(initializeNavigation);safe(bindTheme);safe(initializeQuality);safe(initializeAnimations);
 // R8 footer year: update the static fallback on every page.
 document.querySelectorAll('[data-current-year]').forEach(node => node.textContent = new Date().getFullYear());
 try{await initializeProfile();}catch(error){console.warn('Profile enhancement unavailable:',error);}
 document.dispatchEvent(new CustomEvent('academic:ready'));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
