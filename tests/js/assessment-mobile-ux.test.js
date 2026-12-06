'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ui=fs.readFileSync(path.join(root,'src/measurements/athlete-assessment-ui.js'),'utf8');
const report=fs.readFileSync(path.join(root,'src/measurements/athlete-assessment-report.js'),'utf8');
const roadmap=fs.readFileSync(path.join(root,'ROADMAP.md'),'utf8');

test('physical assessment panel prioritizes a dedicated new-assessment flow',()=>{
 assert.match(html,/id="openNewAssessment"/);
 assert.match(html,/<dialog[^>]*id="assessmentEditorDialog"/);
 assert.match(html,/<form class="assessment-form" id="athleteAssessmentForm">/);
 assert.match(html,/id="closeAssessmentEditor"/);
 assert.equal((html.match(/<details\b/g)||[]).length,(html.match(/<\/details>/g)||[]).length);
 assert.match(ui,/openNewAssessment[^\n]*openAssessmentEditor/);
 assert.match(ui,/startEditAssessment[\s\S]*?openAssessmentEditor\(\)/);
});

test('assessment form fields are constrained to mobile panel width',()=>{
 assert.match(html,/\.assessment-form input,[\s\S]*?max-width:100%/);
 assert.match(html,/\.assessment-editor-dialog\{[\s\S]*?max-height:min\(92dvh/);
 assert.match(html,/@media\(max-width:640px\)[\s\S]*?\.assessment-editor-dialog/);
});

test('printable report offers print and an explicit return to the app',()=>{
 assert.match(report,/id="printReport"/);
 assert.match(report,/id="returnToApp"/);
 assert.match(report,/href="\x27\+returnUrl\+\x27"/);
 assert.match(ui,/returnUrl:root\.location\?\.href/);
 assert.match(ui,/reportWindow\.document\.getElementById\('printReport'\).*reportWindow\.print/);
});

test('unplanned standalone workouts remain recorded as a non-priority roadmap item',()=>{
 assert.match(roadmap,/Registrar treinos avulsos/);
 assert.match(roadmap,/Item sem prioridade/);
});
