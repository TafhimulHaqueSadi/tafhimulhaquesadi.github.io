// Static achievement content and evidence links work with JavaScript disabled.
import {initializeNavigation} from '../navigation.js';
import {initializeTheme,bindTheme} from '../theme.js';
import {initializeAnimations} from '../animations.js';
import {loadData} from '../data-loader.js';
import {siteURL} from '../config.js';
for(const enhance of [initializeTheme,initializeNavigation,bindTheme,initializeAnimations]){try{enhance();}catch(error){console.warn('Optional achievement enhancement:',error);}}
// Honor an independently registered CV without requiring it for the page to render.
(async()=>{try{const profile=await loadData('profile');if(profile.cvRequiresPrivacyReview===false && typeof profile.cv==='string' && profile.cv.startsWith('assets/documents/cv/')){const a=document.querySelector('[data-cv-download]');a.href=siteURL(profile.cv);a.download='';a.hidden=false;}}catch(error){console.warn('Optional CV link unavailable',error);}})();
