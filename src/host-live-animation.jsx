  // Live Animation R3. Numeric snapshots keep native Position properties,
  // control handles and easing in the project without adding a layer.
  var LA_TAG = "MF Live Animation Source", LA_MARK = / ?MF-LA3<([^>]*)>/, laSession = null, laSerial = 0;
  function laComp(d) {
    var c = app.project ? app.project.activeItem : null;
    if (!(c instanceof CompItem) || (d && c.id !== d.compId)) fail("Return to the recorded composition.");
    return c;
  }
  function laLayer(c, id) { var L = byId(c, id); if (!L) fail("A recorded layer no longer exists."); return L; }
  function laTarget(c, N) {
    if (!N || N.comment !== LA_TAG) return null;
    var E = find(N, "Recorded Layer"), n = E ? E.property(1).value : 0;
    return n > 0 && n <= c.numLayers ? c.layer(n) : null;
  }
  function laLegacy(c,L) {
    var i, N, target;
    for(i=1;i<=c.numLayers;i++) {
      N=c.layer(i); target=laTarget(c,N);
      if(target && target.id===L.id && N.nullLayer && N.guideLayer) return N;
    }
    return null;
  }
  function laProps(L) {
    if (!L || L.locked || L.comment===LA_TAG) fail("Select unlocked target layers.");
    var leader=tf(L,"Position"), props=[], i, dim;
    if (!leader) fail(L.name + ": no Position property.");
    if (leader.dimensionsSeparated) {
      dim=L.threeDLayer ? 3 : 2;
      for(i=0;i<dim;i++) props.push(tf(L,"Position_"+i));
    } else props.push(leader);
    for(i=0;i<props.length;i++) {
      if (!props[i] || !props[i].canVaryOverTime) fail(L.name+": Position cannot be animated.");
      if (props[i].expressionEnabled) fail(L.name+": disable the Position expression or convert it to keyframes first.");
    }
    return props;
  }
  function laPoint(props,t) {
    var v=[], i;
    for(i=0;i<props.length;i++) v.push(props[i].valueAtTime(t,true));
    return props.length===1 ? v[0] : v;
  }
  function laNear(x,y) {
    if(typeof x==="number") return typeof y==="number" && Math.abs(x-y)<0.001;
    if(!x || !y || x.length!==y.length) return false;
    for(var j=0;j<x.length;j++) if(!laNear(x[j],y[j])) return false;
    return true;
  }
  function laEnum(x) {
    var I=KeyframeInterpolationType;
    return String(x)===String(I.BEZIER) ? 1 : (String(x)===String(I.HOLD) ? 2 : 0);
  }
  function laNonzero(v) { for(var d=0;d<v.length;d++) if(v[d]!==0) return true; return false; }
  function laSnapshot(L) {
    var props=laProps(L), out=[], p, keys, j,k,a,b,x,y,flags,label,q,si,so;
    for(j=0;j<props.length;j++){
      p=props[j]; keys=[];
      for(k=1;k<=p.numKeys;k++){
        a=laEnum(p.keyInInterpolationType(k)); b=laEnum(p.keyOutInterpolationType(k));
        q=[p.keyTime(k),p.keyValue(k)]; flags=0; si=0; so=0; label=0;
        if(p.isSpatial) {
          si=p.keyInSpatialTangent(k); so=p.keyOutSpatialTangent(k);
          if(p.keySpatialContinuous(k)) flags+=1;
          if(p.keySpatialAutoBezier(k)) flags+=2;
          if(p.keyRoving(k)) flags+=4;
          if(!laNonzero(si) && !laNonzero(so)) {si=0;so=0;}
        }
        if(a===1 || b===1) {
          x=p.keyInTemporalEase(k)[0]; y=p.keyOutTemporalEase(k)[0];
          if(p.keyTemporalContinuous(k)) flags+=8;
          if(p.keyTemporalAutoBezier(k)) flags+=16;
        }
        try {label=p.keyLabel(k);} catch(ignored){}
        if(a || b || flags || si || label) {
          q.push(a,b,flags,si,so,label);
          if(a===1 || b===1) q.push([x.speed,x.influence,y.speed,y.influence]);
        }
        keys.push(q);
      }
      out.push([keys.length ? 0 : p.value,keys]);
    }
    return out;
  }
  function laKeyCount(snap) {
    var seen={},n=0,j,k,keys,t;
    for(j=0;j<snap.length;j++) {
      keys=snap[j][1];
      for(k=0;k<keys.length;k++){t=keys[k][0]; if(!seen[t]) {seen[t]=1;n++;}}
    }
    return n;
  }
  // Round-trip numeric arrays only. No executable expressions in project metadata.
  function laEncode(v) {
    if(typeof v==="number" && isFinite(v)) return String(v);
    if(!v || typeof v!=="object" || typeof v.length!=="number") fail("Invalid Position data.");
    var a=[]; for(var i=0;i<v.length;i++) a.push(laEncode(v[i]));
    return "["+a.join(",")+"]";
  }
  function laDecode(s) {
    var i=0;
    function read(depth) {
      if(depth>16) fail("Damaged Live Animation backup.");
      if(s.charAt(i)==="[") {
        i++; var list=[];
        if(s.charAt(i)!=="]") {
          list.push(read(depth+1));
          while(s.charAt(i)===","){i++;list.push(read(depth+1));}
        }
        if(s.charAt(i++)!=="]") fail("Incomplete Live Animation backup.");
        return list;
      }
      var start=i;
      while(i<s.length && /[0-9.eE+\-]/.test(s.charAt(i))) i++;
      var n=Number(s.substring(start,i));
      if(start===i || !isFinite(n)) fail("Invalid Live Animation backup.");
      return n;
    }
    var data=read(0); if(i!==s.length || !data || data.length!==6) fail("Invalid Live Animation backup.");
    return data;
  }
  function laStamp(snap) {
    var s=laEncode(snap),h=17;
    for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))%2147483647;
    return h;
  }
  function laSave(L,data) {
    var text=L.comment.replace(LA_MARK,"");
    if (data) text+=(text ? " " : "")+"MF-LA3<"+laEncode(data)+">";
    L.comment=text;
    if(L.comment!==text) fail(L.name+": After Effects could not store the complete Position backup.");
  }
  function laEase(speed,inf) { return [new KeyframeEase(speed,Math.min(100,Math.max(0.1,inf)))]; }
  function laWriteSnap(L,snap) {
    var props=laProps(L),I=KeyframeInterpolationType,types=[I.LINEAR,I.BEZIER,I.HOLD],j,k,p,keys,t,v,q,f,e,z;
    if(props.length!==snap.length) fail(L.name+": Position dimensions changed.");
    for(j=0;j<props.length;j++) {
      p=props[j]; keys=snap[j][1]; t=[]; v=[];
      for(k=p.numKeys;k>=1;k--) p.removeKey(k);
      if(!keys.length){ p.setValue(snap[j][0]); continue; }
      for(k=0;k<keys.length;k++){t.push(keys[k][0]); v.push(keys[k][1]);}
      p.setValuesAtTimes(t,v);
      if(p.numKeys!==keys.length) fail(L.name+": After Effects changed the Position key count.");
      z=p.isSpatial && v[0].length===3 ? [0,0,0] : [0,0];
      for(k=1;k<=keys.length;k++) {
        q=keys[k-1]; f=q[4]||0; e=q[8];
        if(p.isSpatial) {
          if(k>1 && k<keys.length) p.setRovingAtKey(k,false);
          p.setSpatialAutoBezierAtKey(k,false); p.setSpatialContinuousAtKey(k,false);
          p.setSpatialTangentsAtKey(k,q[5]||z,q[6]||z);
          if(f&1) p.setSpatialContinuousAtKey(k,true);
          if(f&2) p.setSpatialAutoBezierAtKey(k,true);
        }
        if(e) {
          p.setInterpolationTypeAtKey(k,I.BEZIER,I.BEZIER);
          p.setTemporalAutoBezierAtKey(k,false); p.setTemporalContinuousAtKey(k,false);
          p.setTemporalEaseAtKey(k,laEase(e[0],e[1]),laEase(e[2],e[3]));
        }
        if(!e || q[2]!==1 || q[3]!==1) p.setInterpolationTypeAtKey(k,types[q[2]||0],types[q[3]||0]);
        if(f&8) p.setTemporalContinuousAtKey(k,true);
        if(f&16) p.setTemporalAutoBezierAtKey(k,true);
        if(q[7]) p.setLabelAtKey(k,q[7]);
      }
      if(p.isSpatial) for(k=2;k<keys.length;k++) if(keys[k-1][4]&4) p.setRovingAtKey(k,true);
      for(k=1;k<=keys.length;k++) {
        q=keys[k-1];
        if(Math.abs(p.keyTime(k)-q[0])>0.0001 || !laNear(p.keyValue(k),q[1])) fail(L.name+": could not verify Position key "+k+".");
        if(q[8] && k<keys.length && laEnum(p.keyOutInterpolationType(k))!==q[3]) fail(L.name+": After Effects did not keep the key interpolation.");
      }
    }
  }
  function laLinear(t,v,channels) {
    var out=[],j,k,keys;
    for(j=0;j<channels;j++){
      keys=[]; for(k=0;k<t.length;k++) keys.push([t[k],channels===1 ? v[k] : v[k][j]]);
      out.push([0,keys]);
    }
    return out;
  }
  function laSamples(c,L,snap) {
    var props=laProps(L),start=Infinity,end=-Infinity,t=[],v=[],j,k,keys,all=[],time;
    for(j=0;j<snap.length;j++) {
      keys=snap[j][1];
      for(k=0;k<keys.length;k++) {
        time=keys[k][0]; all.push(time); start=Math.min(start,time); end=Math.max(end,time);
      }
    }
    if(!all.length) return null;
    if((end-start)/c.frameDuration>60000) fail(L.name+": Position spans more than 60,000 frames.");
    for(k=1;start+k*c.frameDuration<end-0.000001;k++) all.push(start+k*c.frameDuration);
    all.sort(function(a,b){return a-b;});
    for(k=0;k<all.length;k++) if(!k || all[k]-all[k-1]>0.000001) {
      t.push(all[k]); v.push(laPoint(props,all[k]));
    }
    return [t,v];
  }
  function laRows(snap) {
    var t=[],v=[],keys=snap[0][1],k,j,p;
    for(k=0;k<keys.length;k++){
      t.push(keys[k][0]);
      if(snap.length===1) v.push(keys[k][1]);
      else {p=[];for(j=0;j<snap.length;j++) p.push(snap[j][1][k][1]);v.push(p);}
    }
    return [t,v];
  }
  // [source kind, slider, original Position, pre-record Position, samples, last written stamp]
  // Kind 1 is a recording, 2 is external animation, 3 is a pre-R3 draft.
  // Old drafts kept smoothed targets and linear raw keys on a guide. Check
  // the old filter before treating a non-matching path as a managed one.
  function laMatchesOld(keys,t,v,amount) {
    var n=v.length,mix=amount/100,r=Math.max(1,Math.round((n-1)/(t[n-1]-t[0])*.25*mix)),i,j,d,w,sum,q;
    for(i=0;i<n;i++){
      if(Math.abs(t[i]-keys[i][0])>0.0001 || keys[i][2] || keys[i][3]) return false;
      if(!i || i===n-1 || !mix || laNear(v[i],v[i-1]) || laNear(v[i],v[i+1])) {
        if(!laNear(v[i],keys[i][1])) return false;
      } else {
        q=[0,0,0];sum=0;
        for(j=Math.max(0,i-r);j<=Math.min(i+r,n-1);j++){
          w=Math.exp(-2*(j-i)*(j-i)/(r*r));sum+=w;
          for(d=0;d<v[i].length;d++) q[d]+=v[j][d]*w;
        }
        for(d=0;d<v[i].length;d++) if(!laNear(v[i][d]+mix*(q[d]/sum-v[i][d]),keys[i][1][d])) return false;
      }
    }
    return true;
  }
  function laRead(c,L,current) {
    var mark=LA_MARK.exec(L.comment),stamp=laStamp(current),data,old,S,T=[],V=[],k,ctrl;
    if(mark) {
      data=laDecode(mark[1]);
      if(data[5]===stamp) return data;
    } else {
      old=laLegacy(c,L);
      if(old) {
        S=tf(old,"Position"); ctrl=find(old,"Motion Smooth %");
        for(k=1;k<=S.numKeys;k++){T.push(S.keyTime(k));V.push(S.keyValue(k));}
        if(T.length>=2 && ctrl && current.length===1 && current[0][1].length===T.length) {
          var matches=laMatchesOld(current[0][1],T,V,0);
          if(matches || (ctrl.property(1).value>0 && laMatchesOld(current[0][1],T,V,ctrl.property(1).value))) return [3,matches?0:ctrl.property(1).value,laLinear(T,V,1),[[V[0],[]]],0,stamp];
        }
      }
    }
    var sampled=laSamples(c,L,current);
    if(!sampled || sampled[0].length<2) return null;
    return [2,0,current,0,sampled,stamp];
  }
  function laDescribe(c,L,current,data) {
    var s=data[4] || laRows(data[2]);
    return {targetId:L.id,name:L.name,stamp:data[5],kind:data[0],amount:data[1],times:s[0],raw:s[1],
      fps:c.frameRate,originalCount:laKeyCount(data[2]),count:laKeyCount(current),separated:current.length>1};
  }
  api.liveAnimationTakesRead=function(){
    var c=laComp(),A=c.selectedLayers,list=[],seen={},i,L,snap,data;
    for(i=0;i<A.length;i++) {
      L=A[i].comment===LA_TAG ? laTarget(c,A[i]) : A[i];
      if(!L || seen[L.id]) continue;
      seen[L.id]=1; snap=laSnapshot(L); data=laRead(c,L,snap);
      if(data) list.push(laDescribe(c,L,snap,data));
    }
    return {compId:c.id,takes:list};
  };
  function laVector(v,n) {
    if(!v || v.length!==n) fail("Invalid Position dimensions.");
    for(var i=0;i<n;i++) if(typeof v[i]!=="number" || !isFinite(v[i])) fail("Invalid Position value.");
  }
  function laLength(v) {var sum=0;for(var i=0;i<v.length;i++) sum+=v[i]*v[i];return Math.sqrt(sum);}
  function laCurve(data,K) {
    var s=data[4] || laRows(data[2]),t=s[0],v=s[1],n=v[0].length,split=data[2].length>1,
      out=[],k,j,i,q,dtIn,dtOut,a,b,x,y,keys,si,so;
    if(!K || K.length<2 || K[0][0]!==0 || K[K.length-1][0]!==t.length-1) fail("Incomplete fitted curve.");
    for(j=0;j<data[2].length;j++){
      keys=[];
      for(k=0;k<K.length;k++){
        q=K[k]; i=q[0]; a=q[2]; b=q[3];
        if(!(i>=0 && i<t.length && Math.floor(i)===i) || (k && i<=K[k-1][0])) fail("Invalid fitted time.");
        laVector(q[1],n);laVector(a,n);laVector(b,n);
        x=(k===0 || k===K.length-1) ? v[i] : q[1];
        if(split) {
          keys.push([t[i],x[j],1,1,0,0,0,0,[a[j],100/3,b[j],100/3]]);
        } else {
          dtIn=k ? (t[i]-t[K[k-1][0]])/3 : 0;
          dtOut=k+1<K.length ? (t[K[k+1][0]]-t[i])/3 : 0;
          si=[]; so=[];
          for(y=0;y<n;y++){si.push(-a[y]*dtIn);so.push(b[y]*dtOut);}
          keys.push([t[i],x,1,1,0,si,so,0,[laLength(a),100/3,laLength(b),100/3]]);
        }
      }
      // A constant separated dimension does not need a stream of keys.
      var flat=split;
      if(flat) for(k=0;k<v.length;k++) if(v[k][j]!==v[0][j]) {flat=false;break;}
      if(flat && !data[2][j][1].length) out.push([v[0][j],[]]);
      else if(flat) out.push([0,[keys[0]]]);
      else out.push([0,keys]);
    }
    return out;
  }
  function laRun(c,jobs,name,end) {
    var before=c.duration, i, j;
    return undo(name,function(){
      var done=0, bad=false,total=0,states=[],snap;
      try {
        if(end>c.duration) c.duration=end;
        for(i=0;i<jobs.length;i++){
          j=jobs[i]; done++;
          if(end>0 && end>j.L.outPoint) {
            j.L.outPoint=end;
            if(j.L.outPoint<end-0.0001) fail(j.L.name+": layer cannot extend to the end of this take.");
          }
          laWriteSnap(j.L,j.next);
          snap=laSnapshot(j.L);
          if(j.data) j.data[5]=laStamp(snap);
          laSave(j.L,j.data);
          total+=laKeyCount(snap);
          states.push({stamp:laStamp(snap),count:laKeyCount(snap)});
        }
        return {count:jobs.length,keys:total,states:states};
      } catch(e) {
        for(i=done-1;i>=0;i--){
          j=jobs[i];
          try { laWriteSnap(j.L,j.before); } catch(x) {bad=true;}
          try { j.L.comment=j.comment; if(j.L.outPoint!==j.outPoint) j.L.outPoint=j.outPoint; } catch(y) {bad=true;}
        }
        if(c.duration!==before) try{c.duration=before;}catch(z){bad=true;}
        if(bad) fail(e.message+" Use After Effects Undo to restore the prior state.");
        throw e;
      }
    });
  }
  function laJob(L,before,next,data) {
    return {L:L,before:before,next:next,data:data,comment:L.comment,outPoint:L.outPoint};
  }
  function laApply(d,remove) {
    var c=laComp(d),jobs=[],seen={},i,L,snap,q,data,next,source;
    if(d.upload) laConsume(d,false);
    if(!d.takes || !d.takes.length) fail("Load Position keys first.");
    if(!remove && (typeof d.amount!=="number" || !isFinite(d.amount) || d.amount<0 || d.amount>100)) fail("Invalid smoothing value.");
    for(i=0;i<d.takes.length;i++){
      q=d.takes[i];L=laLayer(c,q.targetId);
      if(seen[L.id]) fail("Duplicate Position track.");
      seen[L.id]=1;
      if(!L.selected) {
        source=laLegacy(c,L);
        if(!source || !source.selected) fail("Selection changed. Load the selected layers again.");
      }
      snap=laSnapshot(L);
      if(laStamp(snap)!==q.stamp) fail(L.name+": Position changed. Load the keys again to use your edits.");
      data=laRead(c,L,snap);
      if(!data || data[0]!==q.kind || data[1]!==q.previous) fail("Reload the selected Position keys.");
      if(remove) {
        if(data[0]===2) fail("Use 0% to restore imported Position keys.");
        next=data[3]; data=null;
      } else {
        next=d.amount===0 ? data[2] : laCurve(data,q.keys);
        data[1]=d.amount;
        if(!d.amount && data[0]===2) data=null;
      }
      jobs.push(laJob(L,snap,next,data));
    }
    var result=laRun(c,jobs,remove ? "delete live take" : "motion smooth",0);
    if(remove) {
      for(i=0;i<jobs.length;i++){
        source=laLegacy(c,jobs[i].L);
        if(source) { source.locked=false; try {source.remove();} catch(err){source.locked=true;fail("Use After Effects Undo to recover the source.");} }
      }
    }
    return result;
  }
  api.liveAnimationSmoothWrite=function(d){return laApply(d,false);};
  api.liveAnimationDeleteWrite=function(d){return undo("delete live take",function(){return laApply(d,true);});};
  api.liveAnimationNewWrite=function(){
    var c=laComp();
    return undo("new live take",function(){
      var L=c.layers.addNull(c.duration); L.name="Live Take "+L.id;
      only(c,[L]); return {name:L.name};
    });
  };
  api.liveAnimationStartRead=function(d) {
    var c=laComp(), A=c.selectedLayers, layers=[], saved=[],i,L,P,snap,position,animated=false;
    var t=Math.round(c.time/c.frameDuration)*c.frameDuration, end=c.duration;
    if(!A.length || A.length>24) fail("Select between 1 and 24 layers.");
    for(i=0;i<A.length;i++){
      L=A[i]; P=laProps(L);
      if(t<L.inPoint-0.0001 || t>=L.outPoint) fail(L.name+": place the playhead inside the layer.");
      position=laPoint(P,c.time);
      snap=laSnapshot(L); saved.push(snap);
      if(laKeyCount(snap)) animated=true;
      layers.push({id:L.id,name:L.name,position:position});
      end=Math.min(end,L.outPoint);
    }
    laSession={id:++laSerial,comp:c.id,time:c.time,fps:c.frameRate,start:t,layers:layers,saved:saved,pad:d.pad};
    return {session:laSession.id,compId:c.id,cti:c.time,start:t,fps:c.frameRate,width:c.width,height:c.height,layers:layers,
      animated:animated,available:Math.ceil((end-t)/c.frameDuration-0.0001),maxFrames:Math.floor(60000/A.length)};
  };
  function laActive(d,c){
    var r=laSession;
    if(!r || r.id!==d.session || r.comp!==c.id) fail("Start a new recording.");
    if(Math.abs(c.time-r.time)>c.frameDuration/10 || Math.abs(c.frameRate-r.fps)>0.001) fail("Keep the playhead and frame rate fixed while recording.");
    return r;
  }
  api.liveAnimationSampleRead=function(d){
    var c=laComp(d), r=laActive(d,c),positions=[],i;
    for(i=0;i<r.layers.length;i++) positions.push(laPoint(laProps(laLayer(c,r.layers[i].id)),c.time));
    return {positions:positions};
  };
  api.liveAnimationCancelWrite=function(d){
    var c=laComp(d),r=laActive(d,c),i,L,snap,jobs=[];
    if(!r.pad){
      for(i=0;i<r.layers.length;i++){
        L=laLayer(c,r.layers[i].id); snap=laSnapshot(L);
        if(laStamp(snap)!==laStamp(r.saved[i])) jobs.push(laJob(L,snap,r.saved[i],null));
      }
      if(jobs.length) undo("cancel live recording",function(){for(i=0;i<jobs.length;i++) laWriteSnap(jobs[i].L,jobs[i].next);});
    }
    laSession=null; return {canceled:true};
  };
  // Keep CEP requests small even when a take spans thousands of frames.
  // Only numbers and arrays cross the bridge in these batches.
  var laUpload=null;
  api.liveAnimationChunkRead=function(d) {
    if(d.start) laUpload={id:d.id,rows:[],count:0};
    if(!laUpload || laUpload.id!==d.id || d.layer<0 || d.layer>59999 || !d.rows || !d.rows.length) fail("Position transfer interrupted.");
    var row=laUpload.rows[d.layer] || [], i;
    if(row.length!==d.offset || laUpload.count+d.rows.length>600000) fail("Invalid Position batch.");
    for(i=0;i<d.rows.length;i++) row.push(d.rows[i]);
    laUpload.rows[d.layer]=row;laUpload.count+=d.rows.length;
    return row.length;
  };
  function laConsume(d,record) {
    if(!laUpload || laUpload.id!==d.upload) fail("Position transfer expired.");
    var rows=laUpload.rows; laUpload=null;
    if(record) d.tracks=rows;
    else for(var i=0;i<d.takes.length;i++) d.takes[i].keys=rows[i];
  }
  api.liveAnimationCommit=function(d){
    if(d.upload) laConsume(d,true);
    var c=laComp(d),r=laActive(d,c),i,k,L,snap,raw,T=[],jobs=[],targets=[],n=d.tracks[0].length,end,extend=false;
    if(n<2 || n*r.layers.length>60000 || d.tracks.length!==r.layers.length) fail("Invalid recording length.");
    for(k=0;k<n;k++) T.push(r.start+k*c.frameDuration);
    end=T[n-1]+c.frameDuration;
    if(end>c.duration+0.0001) extend=true;
    for(i=0;i<r.layers.length;i++){
      L=laLayer(c,r.layers[i].id);snap=laSnapshot(L);
      if(r.pad && laStamp(snap)!==laStamp(r.saved[i])) fail(L.name+": Position was edited during capture.");
      if(snap.length!==r.saved[i].length || d.tracks[i].length!==n) fail("Position dimensions changed during recording.");
      if(laKeyCount(r.saved[i]) && !d.replace) fail("Confirm replacement of existing Position keys.");
      if(end>L.outPoint+0.0001) extend=true;
      for(k=0;k<n;k++) laVector(d.tracks[i][k],r.layers[i].position.length);
      raw=laLinear(T,d.tracks[i],snap.length);
      jobs.push(laJob(L,snap,raw,[1,0,raw,r.saved[i],0,0])); targets.push(L);
    }
    if(extend && !d.extend) return {needsExtension:true,frames:n,end:end};
    var result=laRun(c,jobs,"record live animation",extend?end:0);
    laSession=null; only(c,targets);result.frames=n;return result;
  };
  // Explicit import retains the native sketch for Delete take. Normal Load
  // accepts arbitrary spacing / easing and never trims or writes anything.
  api.liveAnimationImportWrite=function(){
    var c=laComp(),A=c.selectedLayers,jobs=[],i,k,L,snap,s,t,v,first,last,raw,count=0;
    if(!A.length) fail("Select Motion Sketch layers.");
    for(i=0;i<A.length;i++){
      L=A[i]; snap=laSnapshot(L);
      if(snap.length!==1 || snap[0][1].length<2 || LA_MARK.test(L.comment) || laLegacy(c,L)) fail("Use Load selected keys for this layer.");
      s=laRows(snap);t=s[0];v=s[1];
      for(k=1;k<t.length;k++) if(Math.abs(t[k]-t[k-1]-c.frameDuration)>0.0001) fail("Use Load selected keys for irregular timing.");
      first=0;last=t.length-1;
      while(first<last && laNear(v[first],v[first+1])) first++;
      while(last>first && laNear(v[last],v[last-1])) last--;
      if(first===last) fail(L.name+": no movement.");
      raw=laLinear(t.slice(0,last-first+1),v.slice(first,last+1),1); count+=last-first+1;
      jobs.push(laJob(L,snap,raw,[1,0,raw,snap,0,0]));
    }
    laRun(c,jobs,"import Motion Sketch",0);
    return {frames:count};
  };
