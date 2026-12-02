
document.addEventListener('click',function(ev){
  var t=ev.target.closest('.toggle');
  if(t){document.querySelector('nav.links').classList.toggle('open');}
});
