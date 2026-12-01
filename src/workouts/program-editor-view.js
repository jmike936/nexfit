/* NEXFIT | Pure markup for the program editor modal. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitProgramEditorView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderProgramEditorMarkup(title,fields,escapeHtml){
  return '<div class="modal"><div class="modalhead"><h2>'+escapeHtml(title)+'</h2><button type="button" class="close" id="editorClose">×</button></div><form id="programEditorForm">'+fields+'<div class="formactions"><button type="button" class="secondary" id="editorCancel">Cancelar</button><button type="submit" class="primary" id="editorSave">Salvar alterações</button></div></form></div>';
 }
 return Object.freeze({renderProgramEditorMarkup});
});
