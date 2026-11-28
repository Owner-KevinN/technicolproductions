import {mountPictures} from './portfolio.js';
import {mountVideos} from './videos.js';
export function startMediaTabs(){
 const region=document.querySelector('#portfolio-browser');if(!region)return;
 let started=false;
 function start(){if(started)return;started=true;for(const [id,mount] of [['pictures-panel',mountPictures],['videos-panel',mountVideos]]){const panel=document.getElementById(id);if(!panel)continue;const render=async()=>{panel.setAttribute('aria-busy','true');const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Loading portfolio media.';panel.replaceChildren(status);try{await mount(panel);}catch{status.textContent='Portfolio media could not load.';const retry=document.createElement('button');retry.type='button';retry.className='button secondary';retry.textContent='Try Again';retry.addEventListener('click',render);panel.append(retry);}finally{panel.removeAttribute('aria-busy');}};void render();}}
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();start();}},{rootMargin:'275px'});observer.observe(region);}else start();
}
