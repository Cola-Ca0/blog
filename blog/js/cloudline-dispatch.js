/* A one-message signing demonstration, entirely in the tab.
   No imported keys, no network requests and no persistent message archive. */
(function(){
  'use strict';
  var dialog=document.getElementById('cl-dispatch');
  function find(s){return dialog.querySelector(s);}
  var from=find('#cd-sender'),to=find('#cd-receiver'),send=find('#cd-sign'),check=find('#cd-check');
  var seal=find('#cd-seal'),status=find('output'),generation=0,signature,verifier;
  var cryptoAPI=window.crypto&&window.crypto.subtle,algo={name:'ECDSA',hash:'SHA-256'};
  var ready=!!(cryptoAPI && window.TextEncoder),prompt='Sign the message to begin.';
  function report(s,result){status.textContent=s;status.dataset.result=result||'';}
  function clear(){
    generation++;signature=verifier=null;
    send.disabled=!ready;to.disabled=check.disabled=true;to.value='';
    seal.textContent='Waiting for a signed message…';
    report(ready?prompt:'This demo needs Web Crypto. Open the site on localhost or HTTPS.');
  }
  function reset(){from.value=from.defaultValue;clear();}
  function failed(token){
    if(token!==generation)return;
    clear();report('Signing unavailable in this browser.','error');
  }
  send.onclick=function(){
    clear();
    var token=generation,message=from.value;
    send.disabled=true;
    cryptoAPI.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']).then(function(pair){
      if(token!==generation)return;
      verifier=pair.publicKey;
      return cryptoAPI.sign(algo,pair.privateKey,new TextEncoder().encode(message));
    }).then(function(value){
      if(token!==generation)return;
      signature=value;to.value=message;
      send.disabled=to.disabled=check.disabled=false;
      seal.textContent=Array.from(new Uint8Array(value),function(b){return b.toString(16).padStart(2,'0');}).join('');
      report('Signed. Verify it now, then try editing the received text.');
    }).catch(function(){failed(token);});
  };
  check.onclick=function(){
    if(!signature||!verifier)return;
    var token=++generation;
    cryptoAPI.verify(algo,verifier,signature,new TextEncoder().encode(to.value)).then(function(ok){
      if(token!==generation)return;
      if(ok)report('Verified. The signature matches this message.','ok');
      else report('No match. Restore the received text and verify again.','error');
    }).catch(function(){failed(token);});
  };
  from.oninput=clear;
  to.oninput=function(){generation++;report('Received text edited. The original signature is unchanged.');};
  from.onkeydown=function(e){if(e.key==='Enter')send.click();};
  to.onkeydown=function(e){if(e.key==='Enter')check.click();};
  find('#cd-reset').onclick=reset;
  find('header button').onclick=function(){dialog.close();};
  document.getElementById('cl-sign').onclick=function(){reset();dialog.showModal();dialog.scrollTop=0;};
  dialog.addEventListener('close',reset);
  dialog.onclick=function(e){
    var box=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))dialog.close();
  };
})();
