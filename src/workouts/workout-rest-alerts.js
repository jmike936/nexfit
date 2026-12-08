/* NEXFIT | Workout rest completion alerts (notification + audible cue). */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutRestAlerts=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function createRestAlertController({AudioContextClass,NotificationApi,navigatorRef}={}){
  let audioContext=null,permissionRequest=null;
  function unlockFromUserGesture(){
   let audioReady=Promise.resolve(false);
   // Resume/create Web Audio first, while the click's transient user activation is fresh.
   if(AudioContextClass){
    try{
     if(!audioContext)audioContext=new AudioContextClass();
     if(audioContext.state==='suspended'&&typeof audioContext.resume==='function')audioReady=Promise.resolve(audioContext.resume()).then(()=>audioContext.state==='running',()=>false);
     else audioReady=Promise.resolve(audioContext.state==='running');
    }catch{audioReady=Promise.resolve(false)}
   }
   // Permission is requested in the same trusted click, after audio has been unlocked.
   if(NotificationApi?.permission==='default'&&typeof NotificationApi.requestPermission==='function'&&!permissionRequest){
    try{permissionRequest=Promise.resolve(NotificationApi.requestPermission()).catch(()=> 'denied')}catch{permissionRequest=Promise.resolve('denied')}
   }
   return audioReady;
  }
  function playCompletionSound(){
   if(!audioContext||audioContext.state!=='running')return false;
   try{
    const start=audioContext.currentTime;
    [880,1174].forEach((frequency,index)=>{
     const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),toneStart=start+index*.18;
     oscillator.type='sine';oscillator.frequency.setValueAtTime(frequency,toneStart);
     gain.gain.setValueAtTime(.0001,toneStart);gain.gain.exponentialRampToValueAtTime(.18,toneStart+.025);gain.gain.exponentialRampToValueAtTime(.0001,toneStart+.22);
     oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(toneStart);oscillator.stop(toneStart+.24);
    });
    return true;
   }catch{return false}
  }
  function notifyRestFinished({title='Descanso finalizado',body='',tag='nexfit-rest',onClick}={}){
   let notification=null;
   if(NotificationApi&&NotificationApi.permission==='granted'){
    try{notification=new NotificationApi(title,{body,tag,silent:false});if(typeof onClick==='function')notification.onclick=onClick}catch{}
   }
   const soundPlayed=playCompletionSound();
   try{navigatorRef?.vibrate?.([180,80,180])}catch{}
   return {notificationShown:!!notification,soundPlayed};
  }
  return Object.freeze({unlockFromUserGesture,notifyRestFinished,playCompletionSound});
 }
 return Object.freeze({createRestAlertController});
});
