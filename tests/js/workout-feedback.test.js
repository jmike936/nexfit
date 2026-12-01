'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const feedback=require('../../src/workouts/workout-feedback.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

function fixture(){
 const element={textContent:'',dataset:{},isConnected:true};
 const scheduled=[],cleared=[];
 const controller=feedback.createExecutionFeedbackController({
  getElement:id=>id==='executionFeedback'?element:null,
  setTimeoutFn:(callback,delay)=>{const id=scheduled.length+1;scheduled.push({id,callback,delay});return id},
  clearTimeoutFn:id=>cleared.push(id)
 });
 return {element,scheduled,cleared,controller};
}

test('execution feedback updates text/state and clears the previous timeout before rescheduling',()=>{
 const {element,scheduled,cleared,controller}=fixture();
 controller.setExecutionFeedback('Primeira mensagem');
 assert.equal(element.textContent,'Primeira mensagem');
 assert.equal(element.dataset.state,'info');
 assert.equal(scheduled[0].delay,6500);
 controller.setExecutionFeedback('Atenção','warning');
 assert.deepEqual(cleared,[1]);
 assert.equal(element.textContent,'Atenção');
 assert.equal(element.dataset.state,'warning');
 assert.equal(scheduled.length,2);
});

test('error feedback clears a pending timeout but does not schedule automatic dismissal',()=>{
 const {element,scheduled,cleared,controller}=fixture();
 controller.setExecutionFeedback('Carregando');
 controller.setExecutionFeedback('Falha','error');
 assert.deepEqual(cleared,[1]);
 assert.equal(element.textContent,'Falha');
 assert.equal(element.dataset.state,'error');
 assert.equal(scheduled.length,1);
});

test('automatic dismissal only clears a feedback element that remains connected',()=>{
 const {element,scheduled,controller}=fixture();
 controller.setExecutionFeedback('Mensagem');
 scheduled[0].callback();
 assert.equal(element.textContent,'');
 element.textContent='Ainda visível';
 element.isConnected=false;
 controller.setExecutionFeedback('Outra mensagem');
 scheduled[1].callback();
 assert.equal(element.textContent,'Outra mensagem');
});

test('missing feedback element is a no-op and does not schedule a timeout',()=>{
 const scheduled=[];
 const controller=feedback.createExecutionFeedbackController({
  getElement:()=>null,
  setTimeoutFn:(callback,delay)=>{scheduled.push({callback,delay});return 1},
  clearTimeoutFn:()=>{}
 });
 controller.setExecutionFeedback('Não renderizado');
 assert.equal(scheduled.length,0);
});

test('feedback controller API is frozen and shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutFeedback,feedback);
 assert.equal(Object.isFrozen(feedback),true);
 const instance=fixture().controller;
 assert.equal(Object.isFrozen(instance),true);
});

test('browser loads feedback module before musculacao and caches the versioned asset',()=>{
 const modulePath='./src/workouts/workout-feedback.js?v='+release.build;
 const dialogPath='./src/workouts/workout-dialog-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+dialogPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-feedback.js'));
 assert.ok(!serviceWorker.includes('./workout-feedback.js?v='));
 assert.match(shell,/window\.NexfitWorkoutFeedback/);
 assert.match(shell,/createExecutionFeedbackController\(\{getElement:\$,setTimeoutFn:setTimeout,clearTimeoutFn:clearTimeout\}\)/);
 assert.match(shell,/const setExecutionFeedback=executionFeedbackController\.setExecutionFeedback/);
 assert.doesNotMatch(shell,/let executionFeedbackTimer/);
});
