/* Pure electrical state model. No dependence on DOM or network. */
(function(root){
 function evaluate(mode,faults,en,data){
  const pins=mode==='tri'?data.map((v,i)=>en[i]?v:'Z'):faults.map(v=>v?0:1);
  if(mode==='oc')for(let i=0;i<2;i++)if(pins[i]===1)pins[i]='Z';
  let bus;
  if(mode==='gate')bus=pins[0]&pins[1];
  else if(mode==='oc')bus=pins.includes(0)?0:1;
  else {const active=pins.filter(v=>v!=='Z');bus=active.length===0?'floating':active.some(v=>v!==active[0])?'conflict':active[0];}
  return {pins,bus,alarm:bus===0?'on':bus===1?'off':'unknown'};
 }
 root.SignalModel={evaluate};if(typeof module!=='undefined')module.exports=root.SignalModel;
})(globalThis);
