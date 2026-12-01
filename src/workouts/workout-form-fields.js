/* NEXFIT | HTML builders for workout program forms. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutFormFields=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderBasicField(id,label,placeholder='',type='text'){
  return `<label for="${id}">${label}</label><input id="${id}" type="${type}" placeholder="${placeholder}">`;
 }
 function renderEditorField(id,label,value,type='text',placeholder='',{normalizeHumanText,escapeHtml}){
  const cleanValue=/(Title|Name)$/.test(id)?normalizeHumanText(value):value;
  return '<div class="field"><label for="'+id+'">'+escapeHtml(label)+'</label><input id="'+id+'" type="'+type+'" value="'+escapeHtml(cleanValue)+'" placeholder="'+escapeHtml(placeholder)+'" required></div>';
 }
 function renderEditorArea(id,label,value,escapeHtml){
  return '<div class="field"><label for="'+id+'">'+escapeHtml(label)+'</label><textarea id="'+id+'" rows="3">'+escapeHtml(value)+'</textarea></div>';
 }
 return Object.freeze({renderBasicField,renderEditorField,renderEditorArea});
});
