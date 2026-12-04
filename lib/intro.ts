/**
 * Runs inline before first paint (see app/layout.tsx). Turns the home intro on only for "/",
 * once per browser session, and not when the link points at a section. If the intro script
 * never finishes for any reason, the page shows itself after 9 seconds anyway
 * (except on a first visit, where the welcome waits for the reader).
 */
export const INTRO_SCRIPT = `(function(){try{var d=document.documentElement;if(location.pathname!=='/'||location.hash||sessionStorage.getItem('rw-intro'))return;sessionStorage.setItem('rw-intro','1');d.dataset.intro='play';var w=false;try{w=localStorage.getItem('rewind:welcomed:v2')!=='1'}catch(e){}if(!w)setTimeout(function(){if(d.dataset.intro!=='done')d.dataset.intro='done'},9000)}catch(e){}})();`;
