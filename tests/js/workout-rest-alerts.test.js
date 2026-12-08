'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const alerts=require('../../src/workouts/workout-rest-alerts.js');
const shell=require('node:fs').readFileSync('musculacao.js','utf8');
const home=require('../../src/goals/athlete-home-consistency.js');

test('rest alert unlock requests notification permission and resumes audio from a user gesture',async()=>{
 let permissionRequests=0,resumes=0;
 class FakeAudioContext{
  constructor(){this.state='suspended';this.currentTime=0;this.destination={};}
  resume(){resumes++;this.state='running';return Promise.resolve();}
  createOscillator(){return {frequency:{setValueAtTime(){}},connect(){},start(){},stop(){}};}
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
 }
 class FakeNotification{
  static permission='default';
  static requestPermission(){permissionRequests++;FakeNotification.permission='granted';return Promise.resolve('granted');}
  constructor(title,options){this.title=title;this.options=options;}
 }
 const vibrations=[];
 const controller=alerts.createRestAlertController({AudioContextClass:FakeAudioContext,NotificationApi:FakeNotification,navigatorRef:{vibrate:value=>vibrations.push(value)}});
 assert.equal(await controller.unlockFromUserGesture(),true);
 assert.equal(permissionRequests,1);
 assert.equal(resumes,1);
 const result=controller.notifyRestFinished({title:'Descanso finalizado',body:'É hora de iniciar o exercício.',tag:'rest-test'});
 assert.equal(result.notificationShown,true);
 assert.equal(result.soundPlayed,true);
 assert.deepEqual(vibrations,[[180,80,180]]);
});

test('rest completion still plays an audible cue when notification permission is denied',async()=>{
 class FakeAudioContext{
  constructor(){this.state='suspended';this.currentTime=0;this.destination={};}
  resume(){this.state='running';return Promise.resolve();}
  createOscillator(){return {frequency:{setValueAtTime(){}},connect(){},start(){},stop(){}};}
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
 }
 class DeniedNotification{static permission='denied';}
 const controller=alerts.createRestAlertController({AudioContextClass:FakeAudioContext,NotificationApi:DeniedNotification});
 await controller.unlockFromUserGesture();
 const result=controller.notifyRestFinished({body:'Próxima série'});
 assert.equal(result.notificationShown,false);
 assert.equal(result.soundPlayed,true);
});

test('workout rest completion sends a notification, plays sound and announces the next exercise',()=>{
 assert.match(shell,/prepareRestAlertsFromGesture/);
 assert.match(shell,/pointerdown',prepareRestAlertsFromGesture,true/);
 assert.match(shell,/restAlertController\?\.notifyRestFinished\(/);
 assert.match(shell,/É hora de iniciar o exercício\./);
 assert.doesNotMatch(shell,/notificationsAllowed/);
});

test('home empty-goal card uses period-neutral copy',()=>{
 const fs=require('node:fs');
 const source=fs.readFileSync('src/goals/athlete-home-consistency.js','utf8');
 assert.match(source,/Crie sua meta/);
 assert.match(source,/por dia, semana ou mês/);
 assert.doesNotMatch(source,/Crie sua meta semanal/);
});
