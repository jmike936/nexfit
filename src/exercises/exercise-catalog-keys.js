/* NEXFIT | Pure exercise catalog search and identity keys. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitExerciseCatalogKeys=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function exerciseSearchKey(value){
  return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g,' ');
 }
 function exerciseCatalogKey(value){
  const key=String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]/g,'');
  const aliases={leg45:'legpress45',legpress45grau:'legpress45',legpress45graus:'legpress45',agachamento:'agachamentolivre'};
  return aliases[key]||key;
 }
 return Object.freeze({exerciseSearchKey,exerciseCatalogKey});
});
