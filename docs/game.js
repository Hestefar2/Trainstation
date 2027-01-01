(()=>{var er=function(n,e){let s=n,r=po[e],o=null,a=0,c=null,l=[],u={},d=function(f,_){a=s*4+17,o=(function(M){let A=new Array(M);for(let D=0;D<M;D+=1){A[D]=new Array(M);for(let B=0;B<M;B+=1)A[D][B]=null}return A})(a),h(0,0),h(a-7,0),h(0,a-7),b(),m(),y(f,_),s>=7&&g(f),c==null&&(c=E(s,r,l)),S(c,_)},h=function(f,_){for(let M=-1;M<=7;M+=1)if(!(f+M<=-1||a<=f+M))for(let A=-1;A<=7;A+=1)_+A<=-1||a<=_+A||(0<=M&&M<=6&&(A==0||A==6)||0<=A&&A<=6&&(M==0||M==6)||2<=M&&M<=4&&2<=A&&A<=4?o[f+M][_+A]=!0:o[f+M][_+A]=!1)},p=function(){let f=0,_=0;for(let M=0;M<8;M+=1){d(!0,M);let A=rs.getLostPoint(u);(M==0||f>A)&&(f=A,_=M)}return _},m=function(){for(let f=8;f<a-8;f+=1)o[f][6]==null&&(o[f][6]=f%2==0);for(let f=8;f<a-8;f+=1)o[6][f]==null&&(o[6][f]=f%2==0)},b=function(){let f=rs.getPatternPosition(s);for(let _=0;_<f.length;_+=1)for(let M=0;M<f.length;M+=1){let A=f[_],D=f[M];if(o[A][D]==null)for(let B=-2;B<=2;B+=1)for(let I=-2;I<=2;I+=1)B==-2||B==2||I==-2||I==2||B==0&&I==0?o[A+B][D+I]=!0:o[A+B][D+I]=!1}},g=function(f){let _=rs.getBCHTypeNumber(s);for(let M=0;M<18;M+=1){let A=!f&&(_>>M&1)==1;o[Math.floor(M/3)][M%3+a-8-3]=A}for(let M=0;M<18;M+=1){let A=!f&&(_>>M&1)==1;o[M%3+a-8-3][Math.floor(M/3)]=A}},y=function(f,_){let M=r<<3|_,A=rs.getBCHTypeInfo(M);for(let D=0;D<15;D+=1){let B=!f&&(A>>D&1)==1;D<6?o[D][8]=B:D<8?o[D+1][8]=B:o[a-15+D][8]=B}for(let D=0;D<15;D+=1){let B=!f&&(A>>D&1)==1;D<8?o[8][a-D-1]=B:D<9?o[8][15-D-1+1]=B:o[8][15-D-1]=B}o[a-8][8]=!f},S=function(f,_){let M=-1,A=a-1,D=7,B=0,I=rs.getMaskFunction(_);for(let U=a-1;U>0;U-=2)for(U==6&&(U-=1);;){for(let V=0;V<2;V+=1)if(o[A][U-V]==null){let O=!1;B<f.length&&(O=(f[B]>>>D&1)==1),I(A,U-V)&&(O=!O),o[A][U-V]=O,D-=1,D==-1&&(B+=1,D=7)}if(A+=M,A<0||a<=A){A-=M,M=-M;break}}},L=function(f,_){let M=0,A=0,D=0,B=new Array(_.length),I=new Array(_.length);for(let F=0;F<_.length;F+=1){let W=_[F].dataCount,G=_[F].totalCount-W;A=Math.max(A,W),D=Math.max(D,G),B[F]=new Array(W);for(let qe=0;qe<B[F].length;qe+=1)B[F][qe]=255&f.getBuffer()[qe+M];M+=W;let Z=rs.getErrorCorrectPolynomial(G),be=mo(B[F],Z.getLength()-1).mod(Z);I[F]=new Array(Z.getLength()-1);for(let qe=0;qe<I[F].length;qe+=1){let he=qe+be.getLength()-I[F].length;I[F][qe]=he>=0?be.getAt(he):0}}let U=0;for(let F=0;F<_.length;F+=1)U+=_[F].totalCount;let V=new Array(U),O=0;for(let F=0;F<A;F+=1)for(let W=0;W<_.length;W+=1)F<B[W].length&&(V[O]=B[W][F],O+=1);for(let F=0;F<D;F+=1)for(let W=0;W<_.length;W+=1)F<I[W].length&&(V[O]=I[W][F],O+=1);return V},E=function(f,_,M){let A=Kd.getRSBlocks(f,_),D=Zd();for(let I=0;I<M.length;I+=1){let U=M[I];D.put(U.getMode(),4),D.put(U.getLength(),rs.getLengthInBits(U.getMode(),f)),U.write(D)}let B=0;for(let I=0;I<A.length;I+=1)B+=A[I].dataCount;if(D.getLengthInBits()>B*8)throw"code length overflow. ("+D.getLengthInBits()+">"+B*8+")";for(D.getLengthInBits()+4<=B*8&&D.put(0,4);D.getLengthInBits()%8!=0;)D.putBit(!1);for(;!(D.getLengthInBits()>=B*8||(D.put(236,8),D.getLengthInBits()>=B*8));)D.put(17,8);return L(D,A)};u.addData=function(f,_){_=_||"Byte";let M=null;switch(_){case"Numeric":M=d_(f);break;case"Alphanumeric":M=p_(f);break;case"Byte":M=m_(f);break;case"Kanji":M=g_(f);break;default:throw"mode:"+_}l.push(M),c=null},u.isDark=function(f,_){if(f<0||a<=f||_<0||a<=_)throw f+","+_;return o[f][_]},u.getModuleCount=function(){return a},u.make=function(){if(s<1){let f=1;for(;f<40;f++){let _=Kd.getRSBlocks(f,r),M=Zd();for(let D=0;D<l.length;D++){let B=l[D];M.put(B.getMode(),4),M.put(B.getLength(),rs.getLengthInBits(B.getMode(),f)),B.write(M)}let A=0;for(let D=0;D<_.length;D++)A+=_[D].dataCount;if(M.getLengthInBits()<=A*8)break}s=f}d(!1,p())},u.createTableTag=function(f,_){f=f||2,_=typeof _>"u"?f*4:_;let M="";M+='<table style="',M+=" border-width: 0px; border-style: none;",M+=" border-collapse: collapse;",M+=" padding: 0px; margin: "+_+"px;",M+='">',M+="<tbody>";for(let A=0;A<u.getModuleCount();A+=1){M+="<tr>";for(let D=0;D<u.getModuleCount();D+=1)M+='<td style="',M+=" border-width: 0px; border-style: none;",M+=" border-collapse: collapse;",M+=" padding: 0px; margin: 0px;",M+=" width: "+f+"px;",M+=" height: "+f+"px;",M+=" background-color: ",M+=u.isDark(A,D)?"#000000":"#ffffff",M+=";",M+='"/>';M+="</tr>"}return M+="</tbody>",M+="</table>",M},u.createSvgTag=function(f,_,M,A){let D={};typeof arguments[0]=="object"&&(D=arguments[0],f=D.cellSize,_=D.margin,M=D.alt,A=D.title),f=f||2,_=typeof _>"u"?f*4:_,M=typeof M=="string"?{text:M}:M||{},M.text=M.text||null,M.id=M.text?M.id||"qrcode-description":null,A=typeof A=="string"?{text:A}:A||{},A.text=A.text||null,A.id=A.text?A.id||"qrcode-title":null;let B=u.getModuleCount()*f+_*2,I,U,V,O,F="",W;for(W="l"+f+",0 0,"+f+" -"+f+",0 0,-"+f+"z ",F+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',F+=D.scalable?"":' width="'+B+'px" height="'+B+'px"',F+=' viewBox="0 0 '+B+" "+B+'" ',F+=' preserveAspectRatio="xMinYMin meet"',F+=A.text||M.text?' role="img" aria-labelledby="'+C([A.id,M.id].join(" ").trim())+'"':"",F+=">",F+=A.text?'<title id="'+C(A.id)+'">'+C(A.text)+"</title>":"",F+=M.text?'<description id="'+C(M.id)+'">'+C(M.text)+"</description>":"",F+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',F+='<path d="',V=0;V<u.getModuleCount();V+=1)for(O=V*f+_,I=0;I<u.getModuleCount();I+=1)u.isDark(V,I)&&(U=I*f+_,F+="M"+U+","+O+W);return F+='" stroke="transparent" fill="black"/>',F+="</svg>",F},u.createDataURL=function(f,_){f=f||2,_=typeof _>"u"?f*4:_;let M=u.getModuleCount()*f+_*2,A=_,D=M-_;return x_(M,M,function(B,I){if(A<=B&&B<D&&A<=I&&I<D){let U=Math.floor((B-A)/f),V=Math.floor((I-A)/f);return u.isDark(V,U)?0:1}else return 1})},u.createImgTag=function(f,_,M){f=f||2,_=typeof _>"u"?f*4:_;let A=u.getModuleCount()*f+_*2,D="";return D+="<img",D+=' src="',D+=u.createDataURL(f,_),D+='"',D+=' width="',D+=A,D+='"',D+=' height="',D+=A,D+='"',M&&(D+=' alt="',D+=C(M),D+='"'),D+="/>",D};let C=function(f){let _="";for(let M=0;M<f.length;M+=1){let A=f.charAt(M);switch(A){case"<":_+="&lt;";break;case">":_+="&gt;";break;case"&":_+="&amp;";break;case'"':_+="&quot;";break;default:_+=A;break}}return _},R=function(f){f=typeof f>"u"?2:f;let M=u.getModuleCount()*1+f*2,A=f,D=M-f,B,I,U,V,O,F={"\u2588\u2588":"\u2588","\u2588 ":"\u2580"," \u2588":"\u2584","  ":" "},W={"\u2588\u2588":"\u2580","\u2588 ":"\u2580"," \u2588":" ","  ":" "},G="";for(B=0;B<M;B+=2){for(U=Math.floor((B-A)/1),V=Math.floor((B+1-A)/1),I=0;I<M;I+=1)O="\u2588",A<=I&&I<D&&A<=B&&B<D&&u.isDark(U,Math.floor((I-A)/1))&&(O=" "),A<=I&&I<D&&A<=B+1&&B+1<D&&u.isDark(V,Math.floor((I-A)/1))?O+=" ":O+="\u2588",G+=f<1&&B+1>=D?W[O]:F[O];G+=`
`}return M%2&&f>0?G.substring(0,G.length-M-1)+Array(M+1).join("\u2580"):G.substring(0,G.length-1)};return u.createASCII=function(f,_){if(f=f||1,f<2)return R(_);f-=1,_=typeof _>"u"?f*2:_;let M=u.getModuleCount()*f+_*2,A=_,D=M-_,B,I,U,V,O=Array(f+1).join("\u2588\u2588"),F=Array(f+1).join("  "),W="",G="";for(B=0;B<M;B+=1){for(U=Math.floor((B-A)/f),G="",I=0;I<M;I+=1)V=1,A<=I&&I<D&&A<=B&&B<D&&u.isDark(U,Math.floor((I-A)/f))&&(V=0),G+=V?O:F;for(U=0;U<f;U+=1)W+=G+`
`}return W.substring(0,W.length-1)},u.renderTo2dContext=function(f,_){_=_||2;let M=u.getModuleCount();for(let A=0;A<M;A++)for(let D=0;D<M;D++)f.fillStyle=u.isDark(A,D)?"black":"white",f.fillRect(D*_,A*_,_,_)},u};er.stringToBytes=function(n){let e=[];for(let t=0;t<n.length;t+=1){let i=n.charCodeAt(t);e.push(i&255)}return e};er.createStringToBytes=function(n,e){let t=(function(){let s=__(n),r=function(){let c=s.read();if(c==-1)throw"eof";return c},o=0,a={};for(;;){let c=s.read();if(c==-1)break;let l=r(),u=r(),d=r(),h=String.fromCharCode(c<<8|l),p=u<<8|d;a[h]=p,o+=1}if(o!=e)throw o+" != "+e;return a})(),i=63;return function(s){let r=[];for(let o=0;o<s.length;o+=1){let a=s.charCodeAt(o);if(a<128)r.push(a);else{let c=t[s.charAt(o)];typeof c=="number"?(c&255)==c?r.push(c):(r.push(c>>>8),r.push(c&255)):r.push(i)}}return r}};var hn={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},po={L:1,M:0,Q:3,H:2},ss={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},rs=(function(){let n=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,t=7973,i=21522,s={},r=function(o){let a=0;for(;o!=0;)a+=1,o>>>=1;return a};return s.getBCHTypeInfo=function(o){let a=o<<10;for(;r(a)-r(e)>=0;)a^=e<<r(a)-r(e);return(o<<10|a)^i},s.getBCHTypeNumber=function(o){let a=o<<12;for(;r(a)-r(t)>=0;)a^=t<<r(a)-r(t);return o<<12|a},s.getPatternPosition=function(o){return n[o-1]},s.getMaskFunction=function(o){switch(o){case ss.PATTERN000:return function(a,c){return(a+c)%2==0};case ss.PATTERN001:return function(a,c){return a%2==0};case ss.PATTERN010:return function(a,c){return c%3==0};case ss.PATTERN011:return function(a,c){return(a+c)%3==0};case ss.PATTERN100:return function(a,c){return(Math.floor(a/2)+Math.floor(c/3))%2==0};case ss.PATTERN101:return function(a,c){return a*c%2+a*c%3==0};case ss.PATTERN110:return function(a,c){return(a*c%2+a*c%3)%2==0};case ss.PATTERN111:return function(a,c){return(a*c%3+(a+c)%2)%2==0};default:throw"bad maskPattern:"+o}},s.getErrorCorrectPolynomial=function(o){let a=mo([1],0);for(let c=0;c<o;c+=1)a=a.multiply(mo([1,os.gexp(c)],0));return a},s.getLengthInBits=function(o,a){if(1<=a&&a<10)switch(o){case hn.MODE_NUMBER:return 10;case hn.MODE_ALPHA_NUM:return 9;case hn.MODE_8BIT_BYTE:return 8;case hn.MODE_KANJI:return 8;default:throw"mode:"+o}else if(a<27)switch(o){case hn.MODE_NUMBER:return 12;case hn.MODE_ALPHA_NUM:return 11;case hn.MODE_8BIT_BYTE:return 16;case hn.MODE_KANJI:return 10;default:throw"mode:"+o}else if(a<41)switch(o){case hn.MODE_NUMBER:return 14;case hn.MODE_ALPHA_NUM:return 13;case hn.MODE_8BIT_BYTE:return 16;case hn.MODE_KANJI:return 12;default:throw"mode:"+o}else throw"type:"+a},s.getLostPoint=function(o){let a=o.getModuleCount(),c=0;for(let d=0;d<a;d+=1)for(let h=0;h<a;h+=1){let p=0,m=o.isDark(d,h);for(let b=-1;b<=1;b+=1)if(!(d+b<0||a<=d+b))for(let g=-1;g<=1;g+=1)h+g<0||a<=h+g||b==0&&g==0||m==o.isDark(d+b,h+g)&&(p+=1);p>5&&(c+=3+p-5)}for(let d=0;d<a-1;d+=1)for(let h=0;h<a-1;h+=1){let p=0;o.isDark(d,h)&&(p+=1),o.isDark(d+1,h)&&(p+=1),o.isDark(d,h+1)&&(p+=1),o.isDark(d+1,h+1)&&(p+=1),(p==0||p==4)&&(c+=3)}for(let d=0;d<a;d+=1)for(let h=0;h<a-6;h+=1)o.isDark(d,h)&&!o.isDark(d,h+1)&&o.isDark(d,h+2)&&o.isDark(d,h+3)&&o.isDark(d,h+4)&&!o.isDark(d,h+5)&&o.isDark(d,h+6)&&(c+=40);for(let d=0;d<a;d+=1)for(let h=0;h<a-6;h+=1)o.isDark(h,d)&&!o.isDark(h+1,d)&&o.isDark(h+2,d)&&o.isDark(h+3,d)&&o.isDark(h+4,d)&&!o.isDark(h+5,d)&&o.isDark(h+6,d)&&(c+=40);let l=0;for(let d=0;d<a;d+=1)for(let h=0;h<a;h+=1)o.isDark(h,d)&&(l+=1);let u=Math.abs(100*l/a/a-50)/5;return c+=u*10,c},s})(),os=(function(){let n=new Array(256),e=new Array(256);for(let i=0;i<8;i+=1)n[i]=1<<i;for(let i=8;i<256;i+=1)n[i]=n[i-4]^n[i-5]^n[i-6]^n[i-8];for(let i=0;i<255;i+=1)e[n[i]]=i;let t={};return t.glog=function(i){if(i<1)throw"glog("+i+")";return e[i]},t.gexp=function(i){for(;i<0;)i+=255;for(;i>=256;)i-=255;return n[i]},t})(),mo=function(n,e){if(typeof n.length>"u")throw n.length+"/"+e;let t=(function(){let s=0;for(;s<n.length&&n[s]==0;)s+=1;let r=new Array(n.length-s+e);for(let o=0;o<n.length-s;o+=1)r[o]=n[o+s];return r})(),i={};return i.getAt=function(s){return t[s]},i.getLength=function(){return t.length},i.multiply=function(s){let r=new Array(i.getLength()+s.getLength()-1);for(let o=0;o<i.getLength();o+=1)for(let a=0;a<s.getLength();a+=1)r[o+a]^=os.gexp(os.glog(i.getAt(o))+os.glog(s.getAt(a)));return mo(r,0)},i.mod=function(s){if(i.getLength()-s.getLength()<0)return i;let r=os.glog(i.getAt(0))-os.glog(s.getAt(0)),o=new Array(i.getLength());for(let a=0;a<i.getLength();a+=1)o[a]=i.getAt(a);for(let a=0;a<s.getLength();a+=1)o[a]^=os.gexp(os.glog(s.getAt(a))+r);return mo(o,0).mod(s)},i},Kd=(function(){let n=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],e=function(s,r){let o={};return o.totalCount=s,o.dataCount=r,o},t={},i=function(s,r){switch(r){case po.L:return n[(s-1)*4+0];case po.M:return n[(s-1)*4+1];case po.Q:return n[(s-1)*4+2];case po.H:return n[(s-1)*4+3];default:return}};return t.getRSBlocks=function(s,r){let o=i(s,r);if(typeof o>"u")throw"bad rs block @ typeNumber:"+s+"/errorCorrectionLevel:"+r;let a=o.length/3,c=[];for(let l=0;l<a;l+=1){let u=o[l*3+0],d=o[l*3+1],h=o[l*3+2];for(let p=0;p<u;p+=1)c.push(e(d,h))}return c},t})(),Zd=function(){let n=[],e=0,t={};return t.getBuffer=function(){return n},t.getAt=function(i){let s=Math.floor(i/8);return(n[s]>>>7-i%8&1)==1},t.put=function(i,s){for(let r=0;r<s;r+=1)t.putBit((i>>>s-r-1&1)==1)},t.getLengthInBits=function(){return e},t.putBit=function(i){let s=Math.floor(e/8);n.length<=s&&n.push(0),i&&(n[s]|=128>>>e%8),e+=1},t},d_=function(n){let e=hn.MODE_NUMBER,t=n,i={};i.getMode=function(){return e},i.getLength=function(o){return t.length},i.write=function(o){let a=t,c=0;for(;c+2<a.length;)o.put(s(a.substring(c,c+3)),10),c+=3;c<a.length&&(a.length-c==1?o.put(s(a.substring(c,c+1)),4):a.length-c==2&&o.put(s(a.substring(c,c+2)),7))};let s=function(o){let a=0;for(let c=0;c<o.length;c+=1)a=a*10+r(o.charAt(c));return a},r=function(o){if("0"<=o&&o<="9")return o.charCodeAt(0)-48;throw"illegal char :"+o};return i},p_=function(n){let e=hn.MODE_ALPHA_NUM,t=n,i={};i.getMode=function(){return e},i.getLength=function(r){return t.length},i.write=function(r){let o=t,a=0;for(;a+1<o.length;)r.put(s(o.charAt(a))*45+s(o.charAt(a+1)),11),a+=2;a<o.length&&r.put(s(o.charAt(a)),6)};let s=function(r){if("0"<=r&&r<="9")return r.charCodeAt(0)-48;if("A"<=r&&r<="Z")return r.charCodeAt(0)-65+10;switch(r){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+r}};return i},m_=function(n){let e=hn.MODE_8BIT_BYTE,t=n,i=er.stringToBytes(n),s={};return s.getMode=function(){return e},s.getLength=function(r){return i.length},s.write=function(r){for(let o=0;o<i.length;o+=1)r.put(i[o],8)},s},g_=function(n){let e=hn.MODE_KANJI,t=n,i=er.stringToBytes;(function(o,a){let c=i(o);if(c.length!=2||(c[0]<<8|c[1])!=a)throw"sjis not supported."})("\u53CB",38726);let s=i(n),r={};return r.getMode=function(){return e},r.getLength=function(o){return~~(s.length/2)},r.write=function(o){let a=s,c=0;for(;c+1<a.length;){let l=(255&a[c])<<8|255&a[c+1];if(33088<=l&&l<=40956)l-=33088;else if(57408<=l&&l<=60351)l-=49472;else throw"illegal char at "+(c+1)+"/"+l;l=(l>>>8&255)*192+(l&255),o.put(l,13),c+=2}if(c<a.length)throw"illegal char at "+(c+1)},r},jd=function(){let n=[],e={};return e.writeByte=function(t){n.push(t&255)},e.writeShort=function(t){e.writeByte(t),e.writeByte(t>>>8)},e.writeBytes=function(t,i,s){i=i||0,s=s||t.length;for(let r=0;r<s;r+=1)e.writeByte(t[r+i])},e.writeString=function(t){for(let i=0;i<t.length;i+=1)e.writeByte(t.charCodeAt(i))},e.toByteArray=function(){return n},e.toString=function(){let t="";t+="[";for(let i=0;i<n.length;i+=1)i>0&&(t+=","),t+=n[i];return t+="]",t},e},y_=function(){let n=0,e=0,t=0,i="",s={},r=function(a){i+=String.fromCharCode(o(a&63))},o=function(a){if(a<0)throw"n:"+a;if(a<26)return 65+a;if(a<52)return 97+(a-26);if(a<62)return 48+(a-52);if(a==62)return 43;if(a==63)return 47;throw"n:"+a};return s.writeByte=function(a){for(n=n<<8|a&255,e+=8,t+=1;e>=6;)r(n>>>e-6),e-=6},s.flush=function(){if(e>0&&(r(n<<6-e),n=0,e=0),t%3!=0){let a=3-t%3;for(let c=0;c<a;c+=1)i+="="}},s.toString=function(){return i},s},__=function(n){let e=n,t=0,i=0,s=0,r={};r.read=function(){for(;s<8;){if(t>=e.length){if(s==0)return-1;throw"unexpected end of file./"+s}let c=e.charAt(t);if(t+=1,c=="=")return s=0,-1;if(c.match(/^\s$/))continue;i=i<<6|o(c.charCodeAt(0)),s+=6}let a=i>>>s-8&255;return s-=8,a};let o=function(a){if(65<=a&&a<=90)return a-65;if(97<=a&&a<=122)return a-97+26;if(48<=a&&a<=57)return a-48+52;if(a==43)return 62;if(a==47)return 63;throw"c:"+a};return r},v_=function(n,e){let t=n,i=e,s=new Array(n*e),r={};r.setPixel=function(l,u,d){s[u*t+l]=d},r.write=function(l){l.writeString("GIF87a"),l.writeShort(t),l.writeShort(i),l.writeByte(128),l.writeByte(0),l.writeByte(0),l.writeByte(0),l.writeByte(0),l.writeByte(0),l.writeByte(255),l.writeByte(255),l.writeByte(255),l.writeString(","),l.writeShort(0),l.writeShort(0),l.writeShort(t),l.writeShort(i),l.writeByte(0);let u=2,d=a(u);l.writeByte(u);let h=0;for(;d.length-h>255;)l.writeByte(255),l.writeBytes(d,h,255),h+=255;l.writeByte(d.length-h),l.writeBytes(d,h,d.length-h),l.writeByte(0),l.writeString(";")};let o=function(l){let u=l,d=0,h=0,p={};return p.write=function(m,b){if(m>>>b)throw"length over";for(;d+b>=8;)u.writeByte(255&(m<<d|h)),b-=8-d,m>>>=8-d,h=0,d=0;h=m<<d|h,d=d+b},p.flush=function(){d>0&&u.writeByte(h)},p},a=function(l){let u=1<<l,d=(1<<l)+1,h=l+1,p=c();for(let S=0;S<u;S+=1)p.add(String.fromCharCode(S));p.add(String.fromCharCode(u)),p.add(String.fromCharCode(d));let m=jd(),b=o(m);b.write(u,h);let g=0,y=String.fromCharCode(s[g]);for(g+=1;g<s.length;){let S=String.fromCharCode(s[g]);g+=1,p.contains(y+S)?y=y+S:(b.write(p.indexOf(y),h),p.size()<4095&&(p.size()==1<<h&&(h+=1),p.add(y+S)),y=S)}return b.write(p.indexOf(y),h),b.write(d,h),b.flush(),m.toByteArray()},c=function(){let l={},u=0,d={};return d.add=function(h){if(d.contains(h))throw"dup key:"+h;l[h]=u,u+=1},d.size=function(){return u},d.indexOf=function(h){return l[h]},d.contains=function(h){return typeof l[h]<"u"},d};return r},x_=function(n,e,t){let i=v_(n,e);for(let a=0;a<e;a+=1)for(let c=0;c<n;c+=1)i.setPixel(c,a,t(c,a));let s=jd();i.write(s);let r=y_(),o=s.toByteArray();for(let a=0;a<o.length;a+=1)r.writeByte(o[a]);return r.flush(),"data:image/gif;base64,"+r},Qd=er,QA=er.stringToBytes;var go={s:{card:[0,0,256,306],title:[258,0,244,84],hop:[504,0,78,78],slot:[584,0,52,60],host:[638,0,208,58],join:[848,0,208,58],box:[0,308,256,54],go:[258,308,116,46],del:[376,308,74,46],key:[452,308,48,46],back:[502,308,70,36],bots:[574,308,84,36],qr:[660,308,70,36],big:[0,364,1472,36],small:[0,402,506,18],ink:[508,402,460,16]},ch:"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:/-+!?'&,",w:{small:11,ink:10,big:32}};var Dp=0,Eh=1,Np=2;var ta=1,Up=2,Dr=3,_s=0,En=1,Ri=2,Us=0,Nr=1,Rh=2,Ch=3,Ph=4,Fp=5;var Fs=100,Op=101,Bp=102,kp=103,zp=104,Vp=200,Gp=201,Hp=202,Wp=203,Ih=204,Lh=205,Xp=206,qp=207,Yp=208,$p=209,Jp=210,Kp=211,Zp=212,jp=213,Qp=214,Mc=0,bc=1,wc=2,xr=3,Ac=4,Tc=5,Ec=6,Rc=7,el=0,em=1,tm=2,Ci=0,Dh=1,Nh=2,Uh=3,Fh=4,Oh=5,Bh=6,kh=7;var zh=300,$i=301,vs=302,na=303,ia=304,Sr=1e3,xi=1001,Cc=1002,Qt=1003,tl=1004;var Vh=1005;var bn=1006,nm=1007;var Os=1008;var Pn=1009,Gh=1010,Hh=1011,Ur=1012,nl=1013,ci=1014,zn=1015,li=1016,il=1017,sl=1018,Bs=1020,Wh=35902,Xh=35899,qh=1021,Yh=1022,ui=1023,bi=1026,Pi=1027,rl=1028,ol=1029,xs=1030,al=1031;var cl=1033,sa=33776,ra=33777,oa=33778,aa=33779,ll=35840,ul=35841,hl=35842,fl=35843,dl=36196,pl=37492,ml=37496,gl=37488,yl=37489,ca=37490,_l=37491,vl=37808,xl=37809,Sl=37810,Ml=37811,bl=37812,wl=37813,Al=37814,Tl=37815,El=37816,Rl=37817,Cl=37818,Pl=37819,Il=37820,Ll=37821,Dl=36492,Nl=36494,Ul=36495,Fl=36283,Ol=36284,la=36285,Bl=36286;var To=2300,Pc=2301,xc=2302,vh=2303,xh=2400,Sh=2401,Mh=2402;var im=3200;var kl=0,sm=1,Ji="",Sn="srgb",Eo="srgb-linear",Ro="linear",Vt="srgb";var Sc=7680;var rm=519,om=512,am=513,cm=514,$h=515,lm=516,um=517,Jh=518,Kh=519,Zh=35044;var jh="300 es",$n=2e3,Mr=2001;function M_(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}var b_={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(b_.Float16Array=Float16Array);function w_(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Co(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function hm(){let n=Co("canvas");return n.style.display="block",n}var ep={},br=null;function Po(...n){let e="THREE."+n.shift();br?br("log",e,...n):console.log(e,...n)}function fm(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function wt(...n){n=fm(n);let e="THREE."+n.shift();if(br)br("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function xt(...n){n=fm(n);let e="THREE."+n.shift();if(br)br("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Si(...n){let e=n.join(" ");e in ep||(ep[e]=!0,wt(...n))}function dm(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var pm={[Mc]:Mc,[wc]:Ec,[Ac]:Ac,[xr]:Tc,[bc]:bc,[Ec]:wc,[Rc]:Rc,[Tc]:xr},wi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},fn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var $u=Math.PI/180,Ic=180/Math.PI;function ks(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(fn[n&255]+fn[n>>8&255]+fn[n>>16&255]+fn[n>>24&255]+"-"+fn[e&255]+fn[e>>8&255]+"-"+fn[e>>16&15|64]+fn[e>>24&255]+"-"+fn[t&63|128]+fn[t>>8&255]+"-"+fn[t>>16&255]+fn[t>>24&255]+fn[i&255]+fn[i>>8&255]+fn[i>>16&255]+fn[i>>24&255]).toLowerCase()}function Ut(n,e,t){return Math.max(e,Math.min(t,n))}function A_(n,e){return(n%e+e)%e}function Ju(n,e,t){return(1-t)*n+t*e}function zl(n){return Math.pow(2,Math.floor(Math.log2(n)))}function Vl(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function mm(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;let t=Vl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function gm(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;let t=Vl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var sf=class sf{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ut(this.x,e.x,t.x),this.y=Ut(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ut(this.x,e,t),this.y=Ut(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Ut(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Ut(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};sf.prototype.isVector2=!0;var vt=sf,Ai=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let c=i[s+0],l=i[s+1],u=i[s+2],d=i[s+3],h=r[o+0],p=r[o+1],m=r[o+2],b=r[o+3];if(d!==b||c!==h||l!==p||u!==m){let g=c*h+l*p+u*m+d*b;g<0&&(h=-h,p=-p,m=-m,b=-b,g=-g);let y=1-a;if(g<.9995){let S=Math.acos(g),L=Math.sin(S);y=Math.sin(y*S)/L,a=Math.sin(a*S)/L,c=c*y+h*a,l=l*y+p*a,u=u*y+m*a,d=d*y+b*a}else{c=c*y+h*a,l=l*y+p*a,u=u*y+m*a,d=d*y+b*a;let S=1/Math.sqrt(c*c+l*l+u*u+d*d);c*=S,l*=S,u*=S,d*=S}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],c=i[s+1],l=i[s+2],u=i[s+3],d=r[o],h=r[o+1],p=r[o+2],m=r[o+3];return e[t]=a*m+u*d+c*p-l*h,e[t+1]=c*m+u*h+l*d-a*p,e[t+2]=l*m+u*p+a*h-c*d,e[t+3]=u*m-a*d-c*h-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(i/2),u=a(s/2),d=a(r/2),h=c(i/2),p=c(s/2),m=c(r/2);switch(o){case"XYZ":this._x=h*u*d+l*p*m,this._y=l*p*d-h*u*m,this._z=l*u*m+h*p*d,this._w=l*u*d-h*p*m;break;case"YXZ":this._x=h*u*d+l*p*m,this._y=l*p*d-h*u*m,this._z=l*u*m-h*p*d,this._w=l*u*d+h*p*m;break;case"ZXY":this._x=h*u*d-l*p*m,this._y=l*p*d+h*u*m,this._z=l*u*m+h*p*d,this._w=l*u*d-h*p*m;break;case"ZYX":this._x=h*u*d-l*p*m,this._y=l*p*d+h*u*m,this._z=l*u*m-h*p*d,this._w=l*u*d+h*p*m;break;case"YZX":this._x=h*u*d+l*p*m,this._y=l*p*d+h*u*m,this._z=l*u*m-h*p*d,this._w=l*u*d-h*p*m;break;case"XZY":this._x=h*u*d-l*p*m,this._y=l*p*d-h*u*m,this._z=l*u*m+h*p*d,this._w=l*u*d+h*p*m;break;default:wt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],u=t[6],d=t[10],h=i+a+d;if(h>0){let p=.5/Math.sqrt(h+1);this._w=.25/p,this._x=(u-c)*p,this._y=(r-l)*p,this._z=(o-s)*p}else if(i>a&&i>d){let p=2*Math.sqrt(1+i-a-d);this._w=(u-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+l)/p}else if(a>d){let p=2*Math.sqrt(1+a-i-d);this._w=(r-l)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+u)/p}else{let p=2*Math.sqrt(1+d-i-a);this._w=(o-s)/p,this._x=(r+l)/p,this._y=(c+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ut(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,u=t._w;return this._x=i*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-i*l,this._z=r*u+o*l+i*c-s*a,this._w=o*u-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let c=1-t;if(a<.9995){let l=Math.acos(a),u=Math.sin(l);c=Math.sin(c*l)/u,t=Math.sin(t*l)/u,this._x=this._x*c+i*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this._onChangeCallback()}else this._x=this._x*c+i*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},rf=class rf{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(tp.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(tp.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*i),u=2*(a*t-r*s),d=2*(r*i-o*t);return this.x=t+c*l+o*d-a*u,this.y=i+c*u+a*l-r*d,this.z=s+c*d+r*u-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ut(this.x,e.x,t.x),this.y=Ut(this.y,e.y,t.y),this.z=Ut(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ut(this.x,e,t),this.y=Ut(this.y,e,t),this.z=Ut(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Ut(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Ku.copy(this).projectOnVector(e),this.sub(Ku)}reflect(e){return this.sub(Ku.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Ut(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};rf.prototype.isVector3=!0;var fe=rf,Ku=new fe,tp=new Ai,of=class of{constructor(e,t,i,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,c,l)}set(e,t,i,s,r,o,a,c,l){let u=this.elements;return u[0]=e,u[1]=s,u[2]=a,u[3]=t,u[4]=r,u[5]=c,u[6]=i,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],u=i[4],d=i[7],h=i[2],p=i[5],m=i[8],b=s[0],g=s[3],y=s[6],S=s[1],L=s[4],E=s[7],C=s[2],R=s[5],f=s[8];return r[0]=o*b+a*S+c*C,r[3]=o*g+a*L+c*R,r[6]=o*y+a*E+c*f,r[1]=l*b+u*S+d*C,r[4]=l*g+u*L+d*R,r[7]=l*y+u*E+d*f,r[2]=h*b+p*S+m*C,r[5]=h*g+p*L+m*R,r[8]=h*y+p*E+m*f,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8];return t*o*u-t*a*l-i*r*u+i*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],d=u*o-a*l,h=a*c-u*r,p=l*r-o*c,m=t*d+i*h+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let b=1/m;return e[0]=d*b,e[1]=(s*l-u*i)*b,e[2]=(a*i-s*o)*b,e[3]=h*b,e[4]=(u*t-s*c)*b,e[5]=(s*r-a*t)*b,e[6]=p*b,e[7]=(i*c-l*t)*b,e[8]=(o*t-i*r)*b,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return Si("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Zu.makeScale(e,t)),this}rotate(e){return Si("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Zu.makeRotation(-e)),this}translate(e,t){return Si("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Zu.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};of.prototype.isMatrix3=!0;var At=of,Zu=new At,np=new At().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ip=new At().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function T_(){let n={enabled:!0,workingColorSpace:Eo,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Vt&&(s.r=Hi(s.r),s.g=Hi(s.g),s.b=Hi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Vt&&(s.r=vr(s.r),s.g=vr(s.g),s.b=vr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ji?Ro:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Eo]:{primaries:e,whitePoint:i,transfer:Ro,toXYZ:np,fromXYZ:ip,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Sn},outputColorSpaceConfig:{drawingBufferColorSpace:Sn}},[Sn]:{primaries:e,whitePoint:i,transfer:Vt,toXYZ:np,fromXYZ:ip,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Sn}}}),n}var Nt=T_();function Hi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function vr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var tr,Lc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{tr===void 0&&(tr=Co("canvas")),tr.width=e.width,tr.height=e.height;let s=tr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=tr}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Co("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Hi(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Hi(t[i]/255)*255):t[i]=Hi(t[i]);return{data:t,width:e.width,height:e.height}}else return wt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},E_=0,wr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:E_++}),this.uuid=ks(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(ju(s[o].image)):r.push(ju(s[o]))}else r=ju(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function ju(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Lc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(wt("Texture: Unable to serialize Texture."),{})}var R_=0,Qu=new fe,wn=class n extends wi{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=xi,s=xi,r=bn,o=Os,a=ui,c=Pn,l=n.DEFAULT_ANISOTROPY,u=Ji){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:R_++}),this.uuid=ks(),this.name="",this.source=new wr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new vt(0,0),this.repeat=new vt(1,1),this.center=new vt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new At,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Qu).x}get height(){return this.source.getSize(Qu).y}get depth(){return this.source.getSize(Qu).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){wt(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){wt(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==zh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Sr:e.x=e.x-Math.floor(e.x);break;case xi:e.x=e.x<0?0:1;break;case Cc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Sr:e.y=e.y-Math.floor(e.y);break;case xi:e.y=e.y<0?0:1;break;case Cc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};wn.DEFAULT_IMAGE=null;wn.DEFAULT_MAPPING=zh;wn.DEFAULT_ANISOTROPY=1;var af=class af{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=Ut(e.w,-1,1);this.w=2*Math.acos(t);let i=Math.sqrt(1-t*t);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,c=e.elements,l=c[0],u=c[4],d=c[8],h=c[1],p=c[5],m=c[9],b=c[2],g=c[6],y=c[10];if(Math.abs(u-h)<.01&&Math.abs(d-b)<.01&&Math.abs(m-g)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+b)<.1&&Math.abs(m+g)<.1&&Math.abs(l+p+y-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let L=(l+1)/2,E=(p+1)/2,C=(y+1)/2,R=(u+h)/4,f=(d+b)/4,_=(m+g)/4;return L>E&&L>C?L<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(L),s=R/i,r=f/i):E>C?E<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(E),i=R/s,r=_/s):C<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),i=f/r,s=_/r),this.set(i,s,r,t),this}let S=Math.sqrt((g-m)*(g-m)+(d-b)*(d-b)+(h-u)*(h-u));return Math.abs(S)<.001&&(S=1),this.x=(g-m)/S,this.y=(d-b)/S,this.z=(h-u)/S,this.w=Math.acos((l+p+y-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ut(this.x,e.x,t.x),this.y=Ut(this.y,e.y,t.y),this.z=Ut(this.z,e.z,t.z),this.w=Ut(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ut(this.x,e,t),this.y=Ut(this.y,e,t),this.z=Ut(this.z,e,t),this.w=Ut(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Ut(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};af.prototype.isVector4=!0;var qt=af,Dc=class extends wi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:bn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new qt(0,0,e,t),this.scissorTest=!1,this.viewport=new qt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new wn({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:bn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],c=a.images?a.images[0]:a.image;c.width=e,c.height=t,c.depth=i,a.isData3DTexture!==!0&&(a.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new wr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Fn=class extends Dc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Io=class extends wn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Qt,this.minFilter=Qt,this.wrapR=xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Nc=class extends wn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Qt,this.minFilter=Qt,this.wrapR=xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Qc=class Qc{constructor(e,t,i,s,r,o,a,c,l,u,d,h,p,m,b,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,c,l,u,d,h,p,m,b,g)}set(e,t,i,s,r,o,a,c,l,u,d,h,p,m,b,g){let y=this.elements;return y[0]=e,y[4]=t,y[8]=i,y[12]=s,y[1]=r,y[5]=o,y[9]=a,y[13]=c,y[2]=l,y[6]=u,y[10]=d,y[14]=h,y[3]=p,y[7]=m,y[11]=b,y[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Qc().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/nr.setFromMatrixColumn(e,0).length(),r=1/nr.setFromMatrixColumn(e,1).length(),o=1/nr.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let h=o*u,p=o*d,m=a*u,b=a*d;t[0]=c*u,t[4]=-c*d,t[8]=l,t[1]=p+m*l,t[5]=h-b*l,t[9]=-a*c,t[2]=b-h*l,t[6]=m+p*l,t[10]=o*c}else if(e.order==="YXZ"){let h=c*u,p=c*d,m=l*u,b=l*d;t[0]=h+b*a,t[4]=m*a-p,t[8]=o*l,t[1]=o*d,t[5]=o*u,t[9]=-a,t[2]=p*a-m,t[6]=b+h*a,t[10]=o*c}else if(e.order==="ZXY"){let h=c*u,p=c*d,m=l*u,b=l*d;t[0]=h-b*a,t[4]=-o*d,t[8]=m+p*a,t[1]=p+m*a,t[5]=o*u,t[9]=b-h*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let h=o*u,p=o*d,m=a*u,b=a*d;t[0]=c*u,t[4]=m*l-p,t[8]=h*l+b,t[1]=c*d,t[5]=b*l+h,t[9]=p*l-m,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let h=o*c,p=o*l,m=a*c,b=a*l;t[0]=c*u,t[4]=b-h*d,t[8]=m*d+p,t[1]=d,t[5]=o*u,t[9]=-a*u,t[2]=-l*u,t[6]=p*d+m,t[10]=h-b*d}else if(e.order==="XZY"){let h=o*c,p=o*l,m=a*c,b=a*l;t[0]=c*u,t[4]=-d,t[8]=l*u,t[1]=h*d+b,t[5]=o*u,t[9]=p*d-m,t[2]=m*d-p,t[6]=a*u,t[10]=b*d+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(C_,e,P_)}lookAt(e,t,i){let s=this.elements;return Dn.subVectors(e,t),Dn.lengthSq()===0&&(Dn.z=1),Dn.normalize(),as.crossVectors(i,Dn),as.lengthSq()===0&&(Math.abs(i.z)===1?Dn.x+=1e-4:Dn.z+=1e-4,Dn.normalize(),as.crossVectors(i,Dn)),as.normalize(),Xa.crossVectors(Dn,as),s[0]=as.x,s[4]=Xa.x,s[8]=Dn.x,s[1]=as.y,s[5]=Xa.y,s[9]=Dn.y,s[2]=as.z,s[6]=Xa.z,s[10]=Dn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],u=i[1],d=i[5],h=i[9],p=i[13],m=i[2],b=i[6],g=i[10],y=i[14],S=i[3],L=i[7],E=i[11],C=i[15],R=s[0],f=s[4],_=s[8],M=s[12],A=s[1],D=s[5],B=s[9],I=s[13],U=s[2],V=s[6],O=s[10],F=s[14],W=s[3],G=s[7],Z=s[11],Se=s[15];return r[0]=o*R+a*A+c*U+l*W,r[4]=o*f+a*D+c*V+l*G,r[8]=o*_+a*B+c*O+l*Z,r[12]=o*M+a*I+c*F+l*Se,r[1]=u*R+d*A+h*U+p*W,r[5]=u*f+d*D+h*V+p*G,r[9]=u*_+d*B+h*O+p*Z,r[13]=u*M+d*I+h*F+p*Se,r[2]=m*R+b*A+g*U+y*W,r[6]=m*f+b*D+g*V+y*G,r[10]=m*_+b*B+g*O+y*Z,r[14]=m*M+b*I+g*F+y*Se,r[3]=S*R+L*A+E*U+C*W,r[7]=S*f+L*D+E*V+C*G,r[11]=S*_+L*B+E*O+C*Z,r[15]=S*M+L*I+E*F+C*Se,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],u=e[2],d=e[6],h=e[10],p=e[14],m=e[3],b=e[7],g=e[11],y=e[15],S=c*p-l*h,L=a*p-l*d,E=a*h-c*d,C=o*p-l*u,R=o*h-c*u,f=o*d-a*u;return t*(b*S-g*L+y*E)-i*(m*S-g*C+y*R)+s*(m*L-b*C+y*f)-r*(m*E-b*R+g*f)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],c=e[2],l=e[6],u=e[10];return t*(o*u-a*l)-i*(r*u-a*c)+s*(r*l-o*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],d=e[9],h=e[10],p=e[11],m=e[12],b=e[13],g=e[14],y=e[15],S=t*a-i*o,L=t*c-s*o,E=t*l-r*o,C=i*c-s*a,R=i*l-r*a,f=s*l-r*c,_=u*b-d*m,M=u*g-h*m,A=u*y-p*m,D=d*g-h*b,B=d*y-p*b,I=h*y-p*g,U=S*I-L*B+E*D+C*A-R*M+f*_;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let V=1/U;return e[0]=(a*I-c*B+l*D)*V,e[1]=(s*B-i*I-r*D)*V,e[2]=(b*f-g*R+y*C)*V,e[3]=(h*R-d*f-p*C)*V,e[4]=(c*A-o*I-l*M)*V,e[5]=(t*I-s*A+r*M)*V,e[6]=(g*E-m*f-y*L)*V,e[7]=(u*f-h*E+p*L)*V,e[8]=(o*B-a*A+l*_)*V,e[9]=(i*A-t*B-r*_)*V,e[10]=(m*R-b*E+y*S)*V,e[11]=(d*E-u*R-p*S)*V,e[12]=(a*M-o*D-c*_)*V,e[13]=(t*D-i*M+s*_)*V,e[14]=(b*L-m*C-g*S)*V,e[15]=(u*C-d*L+h*S)*V,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,c=e.z,l=r*o,u=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+i,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,u=o+o,d=a+a,h=r*l,p=r*u,m=r*d,b=o*u,g=o*d,y=a*d,S=c*l,L=c*u,E=c*d,C=i.x,R=i.y,f=i.z;return s[0]=(1-(b+y))*C,s[1]=(p+E)*C,s[2]=(m-L)*C,s[3]=0,s[4]=(p-E)*R,s[5]=(1-(h+y))*R,s[6]=(g+S)*R,s[7]=0,s[8]=(m+L)*f,s[9]=(g-S)*f,s[10]=(1-(h+b))*f,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let o=nr.set(s[0],s[1],s[2]).length(),a=nr.set(s[4],s[5],s[6]).length(),c=nr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),si.copy(this);let l=1/o,u=1/a,d=1/c;return si.elements[0]*=l,si.elements[1]*=l,si.elements[2]*=l,si.elements[4]*=u,si.elements[5]*=u,si.elements[6]*=u,si.elements[8]*=d,si.elements[9]*=d,si.elements[10]*=d,t.setFromRotationMatrix(si),i.x=o,i.y=a,i.z=c,this}makePerspective(e,t,i,s,r,o,a=$n,c=!1){let l=this.elements,u=2*r/(t-e),d=2*r/(i-s),h=(t+e)/(t-e),p=(i+s)/(i-s),m,b;if(c)m=r/(o-r),b=o*r/(o-r);else if(a===$n)m=-(o+r)/(o-r),b=-2*o*r/(o-r);else if(a===Mr)m=-o/(o-r),b=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=b,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=$n,c=!1){let l=this.elements,u=2/(t-e),d=2/(i-s),h=-(t+e)/(t-e),p=-(i+s)/(i-s),m,b;if(c)m=1/(o-r),b=o/(o-r);else if(a===$n)m=-2/(o-r),b=-(o+r)/(o-r);else if(a===Mr)m=-1/(o-r),b=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=0,l[12]=h,l[1]=0,l[5]=d,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=m,l[14]=b,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Qc.prototype.isMatrix4=!0;var Bt=Qc,nr=new fe,si=new Bt,C_=new fe(0,0,0),P_=new fe(1,1,1),as=new fe,Xa=new fe,Dn=new fe,sp=new Bt,rp=new Ai,Wi=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],d=s[2],h=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(Ut(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(h,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ut(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ut(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ut(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Ut(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Ut(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,p),this._y=0);break;default:wt("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return sp.makeRotationFromQuaternion(e),this.setFromRotationMatrix(sp,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return rp.setFromEuler(this),this.setFromQuaternion(rp,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Wi.DEFAULT_ORDER="XYZ";var Ar=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},I_=0,op=new fe,ir=new Ai,Bi=new Bt,qa=new fe,yo=new fe,L_=new fe,D_=new Ai,ap=new fe(1,0,0),cp=new fe(0,1,0),lp=new fe(0,0,1),up={type:"added"},N_={type:"removed"},sr={type:"childadded",child:null},eh={type:"childremoved",child:null},th=!0,nh=!0,An=class n extends wi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:I_++}),this.uuid=ks(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new fe,t=new Wi,i=new Ai,s=new fe(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Bt},normalMatrix:{value:new At}}),this.matrix=new Bt,this.matrixWorld=new Bt,this.matrixAutoUpdate=th,this.matrixWorldAutoUpdate=nh,this.matrixWorldNeedsUpdate=!1,this.layers=new Ar,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ir.setFromAxisAngle(e,t),this.quaternion.multiply(ir),this}rotateOnWorldAxis(e,t){return ir.setFromAxisAngle(e,t),this.quaternion.premultiply(ir),this}rotateX(e){return this.rotateOnAxis(ap,e)}rotateY(e){return this.rotateOnAxis(cp,e)}rotateZ(e){return this.rotateOnAxis(lp,e)}translateOnAxis(e,t){return op.copy(e).applyQuaternion(this.quaternion),this.position.add(op.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ap,e)}translateY(e){return this.translateOnAxis(cp,e)}translateZ(e){return this.translateOnAxis(lp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Bi.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?qa.copy(e):qa.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),yo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Bi.lookAt(yo,qa,this.up):Bi.lookAt(qa,yo,this.up),this.quaternion.setFromRotationMatrix(Bi),s&&(Bi.extractRotation(s.matrixWorld),ir.setFromRotationMatrix(Bi),this.quaternion.premultiply(ir.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(xt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(up),sr.child=e,this.dispatchEvent(sr),sr.child=null):xt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(N_),eh.child=e,this.dispatchEvent(eh),eh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Bi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Bi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Bi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(up),sr.child=e,this.dispatchEvent(sr),sr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yo,e,L_),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yo,D_,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let d=c[l];r(e.shapes,d)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),u=o(e.images),d=o(e.shapes),h=o(e.skeletons),p=o(e.animations),m=o(e.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=s,i;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Si('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),th}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Si('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),th=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Si('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),nh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Si('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),nh=e}};An.DEFAULT_UP=new fe(0,1,0);var Mi=class extends An{constructor(){super(),this.isGroup=!0,this.type="Group"}},U_={type:"move"},Tr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Mi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Mi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new fe,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new fe),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Mi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new fe,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new fe,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let b of e.hand.values()){let g=t.getJointPose(b,i),y=this._getHandJoint(l,b);g!==null&&(y.matrix.fromArray(g.transform.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale),y.matrixWorldNeedsUpdate=!0,y.jointRadius=g.radius),y.visible=g!==null}let u=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],h=u.position.distanceTo(d.position),p=.02,m=.005;l.inputState.pinching&&h>p+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&h<=p-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(U_)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Mi;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},ym={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ri={h:0,s:0,l:0},Ps={h:0,s:0,l:0};function ih(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ct=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Sn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Nt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Nt.workingColorSpace){return this.r=e,this.g=t,this.b=i,Nt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Nt.workingColorSpace){if(e=A_(e,1),t=Ut(t,0,1),i=Ut(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=ih(o,r,e+1/3),this.g=ih(o,r,e),this.b=ih(o,r,e-1/3)}return Nt.colorSpaceToWorking(this,s),this}setStyle(e,t=Sn){function i(r){r!==void 0&&parseFloat(r)<1&&wt("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:wt("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);wt("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Sn){let i=ym[e.toLowerCase()];return i!==void 0?this.setHex(i,t):wt("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Hi(e.r),this.g=Hi(e.g),this.b=Hi(e.b),this}copyLinearToSRGB(e){return this.r=vr(e.r),this.g=vr(e.g),this.b=vr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Sn){return Nt.workingToColorSpace(dn.copy(this),e),Math.round(Ut(dn.r*255,0,255))*65536+Math.round(Ut(dn.g*255,0,255))*256+Math.round(Ut(dn.b*255,0,255))}getHexString(e=Sn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Nt.workingColorSpace){Nt.workingToColorSpace(dn.copy(this),t);let i=dn.r,s=dn.g,r=dn.b,o=Math.max(i,s,r),a=Math.min(i,s,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let d=o-a;switch(l=u<=.5?d/(o+a):d/(2-o-a),o){case i:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-i)/d+2;break;case r:c=(i-s)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=Nt.workingColorSpace){return Nt.workingToColorSpace(dn.copy(this),t),e.r=dn.r,e.g=dn.g,e.b=dn.b,e}getStyle(e=Sn){Nt.workingToColorSpace(dn.copy(this),e);let t=dn.r,i=dn.g,s=dn.b;return e!==Sn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(ri),this.setHSL(ri.h+e,ri.s+t,ri.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(ri),e.getHSL(Ps),ri.s===0&&(ri.h=Ps.h),Ps.s===0&&(Ps.h=ri.h);let i=Ju(ri.h,Ps.h,t),s=Ju(ri.s,Ps.s,t),r=Ju(ri.l,Ps.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},dn=new Ct;Ct.NAMES=ym;var Lo=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ct(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Do=class extends An{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Wi,this.environmentIntensity=1,this.environmentRotation=new Wi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},oi=new fe,ki=new fe,sh=new fe,zi=new fe,rr=new fe,or=new fe,hp=new fe,rh=new fe,oh=new fe,ah=new fe,ch=new qt,lh=new qt,uh=new qt,Er=class n{constructor(e=new fe,t=new fe,i=new fe){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),oi.subVectors(e,t),s.cross(oi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){oi.subVectors(s,t),ki.subVectors(i,t),sh.subVectors(e,t);let o=oi.dot(oi),a=oi.dot(ki),c=oi.dot(sh),l=ki.dot(ki),u=ki.dot(sh),d=o*l-a*a;if(d===0)return r.set(0,0,0),null;let h=1/d,p=(l*c-a*u)*h,m=(o*u-a*c)*h;return r.set(1-p-m,m,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,zi)===null?!1:zi.x>=0&&zi.y>=0&&zi.x+zi.y<=1}static getInterpolation(e,t,i,s,r,o,a,c){return this.getBarycoord(e,t,i,s,zi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,zi.x),c.addScaledVector(o,zi.y),c.addScaledVector(a,zi.z),c)}static getInterpolatedAttribute(e,t,i,s,r,o){return ch.setScalar(0),lh.setScalar(0),uh.setScalar(0),ch.fromBufferAttribute(e,t),lh.fromBufferAttribute(e,i),uh.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(ch,r.x),o.addScaledVector(lh,r.y),o.addScaledVector(uh,r.z),o}static isFrontFacing(e,t,i,s){return oi.subVectors(i,t),ki.subVectors(e,t),oi.cross(ki).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return oi.subVectors(this.c,this.b),ki.subVectors(this.a,this.b),oi.cross(ki).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;rr.subVectors(s,i),or.subVectors(r,i),rh.subVectors(e,i);let c=rr.dot(rh),l=or.dot(rh);if(c<=0&&l<=0)return t.copy(i);oh.subVectors(e,s);let u=rr.dot(oh),d=or.dot(oh);if(u>=0&&d<=u)return t.copy(s);let h=c*d-u*l;if(h<=0&&c>=0&&u<=0&&c-u>0)return o=c/(c-u),t.copy(i).addScaledVector(rr,o);ah.subVectors(e,r);let p=rr.dot(ah),m=or.dot(ah);if(m>=0&&p<=m)return t.copy(r);let b=p*l-c*m;if(b<=0&&l>=0&&m<=0)return a=l/(l-m),t.copy(i).addScaledVector(or,a);let g=u*m-p*d;if(g<=0&&d-u>=0&&p-m>=0)return hp.subVectors(r,s),a=(d-u)/(d-u+(p-m)),t.copy(s).addScaledVector(hp,a);let y=1/(g+b+h);return o=b*y,a=h*y,t.copy(i).addScaledVector(rr,o).addScaledVector(or,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Ti=class{constructor(e=new fe(1/0,1/0,1/0),t=new fe(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(ai.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(ai.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=ai.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ai):ai.fromBufferAttribute(r,o),ai.applyMatrix4(e.matrixWorld),this.expandByPoint(ai);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ya.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ya.copy(i.boundingBox)),Ya.applyMatrix4(e.matrixWorld),this.union(Ya)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,ai),ai.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(_o),$a.subVectors(this.max,_o),ar.subVectors(e.a,_o),cr.subVectors(e.b,_o),lr.subVectors(e.c,_o),!hh(F_,ar,cr,lr,$a)))return!1;cs.subVectors(cr,ar),ls.subVectors(lr,cr),Is.subVectors(ar,lr);let t=[0,-cs.z,cs.y,0,-ls.z,ls.y,0,-Is.z,Is.y,cs.z,0,-cs.x,ls.z,0,-ls.x,Is.z,0,-Is.x,-cs.y,cs.x,0,-ls.y,ls.x,0,-Is.y,Is.x,0];return hh(t,ar,cr,lr,$a)?(Ja.crossVectors(cs,ls),t=[Ja.x,Ja.y,Ja.z],hh(t,ar,cr,lr,$a)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ai).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ai).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Vi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Vi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Vi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Vi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Vi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Vi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Vi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Vi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Vi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Vi=[new fe,new fe,new fe,new fe,new fe,new fe,new fe,new fe],ai=new fe,Ya=new Ti,ar=new fe,cr=new fe,lr=new fe,cs=new fe,ls=new fe,Is=new fe,_o=new fe,$a=new fe,Ja=new fe,Ls=new fe,F_=[1,0,0,0,1,0,0,0,1];function hh(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Ls.fromArray(n,r);let a=s.x*Math.abs(Ls.x)+s.y*Math.abs(Ls.y)+s.z*Math.abs(Ls.z),c=e.dot(Ls),l=t.dot(Ls),u=i.dot(Ls);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var nn=new fe,Ka=new vt,O_=0,Jn=class extends wi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:O_++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Zh,this.updateRanges=[],this.gpuType=zn,this.version=0,this._normalizationScale=e!==void 0?Vl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Ka.fromBufferAttribute(this,t),Ka.applyMatrix3(e),this.setXY(t,Ka.x,Ka.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)nn.fromBufferAttribute(this,t),nn.applyMatrix3(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)nn.fromBufferAttribute(this,t),nn.applyMatrix4(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)nn.fromBufferAttribute(this,t),nn.applyNormalMatrix(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)nn.fromBufferAttribute(this,t),nn.transformDirection(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):mm(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):gm(e,this.array)}};var No=class extends Jn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Uo=class extends Jn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Zt=class extends Jn{constructor(e,t,i){super(new Float32Array(e),t,i)}},B_=new Ti,vo=new fe,fh=new fe,hs=class{constructor(e=new fe,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):B_.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;vo.subVectors(e,this.center);let t=vo.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(vo,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(fh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(vo.copy(e.center).add(fh)),this.expandByPoint(vo.copy(e.center).sub(fh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},k_=0,Yn=new Bt,dh=new An,ur=new fe,Nn=new Ti,xo=new Ti,_i=new fe,Za=new fe,ja=new fe,On=class n extends wi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:k_++}),this.uuid=ks(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(M_(e)?Uo:No)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new At().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Yn.makeRotationFromQuaternion(e),this.applyMatrix4(Yn),this}rotateX(e){return Yn.makeRotationX(e),this.applyMatrix4(Yn),this}rotateY(e){return Yn.makeRotationY(e),this.applyMatrix4(Yn),this}rotateZ(e){return Yn.makeRotationZ(e),this.applyMatrix4(Yn),this}translate(e,t,i){return Yn.makeTranslation(e,t,i),this.applyMatrix4(Yn),this}scale(e,t,i){return Yn.makeScale(e,t,i),this.applyMatrix4(Yn),this}lookAt(e){return dh.lookAt(e),dh.updateMatrix(),this.applyMatrix4(dh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ur).negate(),this.translate(ur.x,ur.y,ur.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Zt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&wt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ti);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){xt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new fe(-1/0,-1/0,-1/0),new fe(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Nn.setFromBufferAttribute(r),this.morphTargetsRelative?(Za.addVectors(this.boundingBox.min,Nn.min),ja.addVectors(this.boundingBox.max,Nn.max),this.boundingBox.expandByPoint(Za),this.boundingBox.expandByPoint(ja)):(this.boundingBox.expandByPoint(Nn.min),this.boundingBox.expandByPoint(Nn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&xt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new hs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){xt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new fe,1/0);return}if(e){let i=this.boundingSphere.center;if(Nn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];xo.setFromBufferAttribute(a),this.morphTargetsRelative?(Za.addVectors(Nn.min,xo.min),ja.addVectors(Nn.max,xo.max),Nn.expandByPoint(Za),Nn.expandByPoint(ja)):(Nn.expandByPoint(xo.min),Nn.expandByPoint(xo.max))}Nn.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)_i.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(_i));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)_i.fromBufferAttribute(a,l),c&&(ur.fromBufferAttribute(e,l),_i.add(ur)),s=Math.max(s,i.distanceToSquared(_i))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&xt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){xt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new Jn(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(i.count);for(let M=0;M<i.count;M++)a[M]=new fe,c[M]=new fe;let u=new fe,d=new fe,h=new fe,p=new vt,m=new vt,b=new vt,g=new fe,y=new fe;function S(M,A,D){l[M]=l[A]=l[D]=1,u.fromBufferAttribute(i,M),d.fromBufferAttribute(i,A),h.fromBufferAttribute(i,D),p.fromBufferAttribute(r,M),m.fromBufferAttribute(r,A),b.fromBufferAttribute(r,D),d.sub(u),h.sub(u),m.sub(p),b.sub(p);let B=1/(m.x*b.y-b.x*m.y);isFinite(B)&&(g.copy(d).multiplyScalar(b.y).addScaledVector(h,-m.y).multiplyScalar(B),y.copy(h).multiplyScalar(m.x).addScaledVector(d,-b.x).multiplyScalar(B),a[M].add(g),a[A].add(g),a[D].add(g),c[M].add(y),c[A].add(y),c[D].add(y))}let L=this.groups;L.length===0&&(L=[{start:0,count:e.count}]);for(let M=0,A=L.length;M<A;++M){let D=L[M],B=D.start,I=D.count;for(let U=B,V=Math.min(e.count,B+I);U<V;U+=3)S(e.getX(U+0),e.getX(U+1),e.getX(U+2))}let E=new fe,C=new fe,R=new fe,f=new fe;function _(M){R.fromBufferAttribute(s,M),f.copy(R);let A=a[M];E.copy(A),E.sub(R.multiplyScalar(R.dot(A))).normalize(),E.lengthSq()===0&&(Math.abs(f.x)<.9?E.set(1,0,0):E.set(0,1,0),E.crossVectors(f,E).normalize()),C.crossVectors(f,A);let B=C.dot(c[M])<0?-1:1;o.setXYZW(M,E.x,E.y,E.z,B)}for(let M=0,A=i.count;M<A;++M)l[M]&&_(M);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Jn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let h=0,p=i.count;h<p;h++)i.setXYZ(h,0,0,0);let s=new fe,r=new fe,o=new fe,a=new fe,c=new fe,l=new fe,u=new fe,d=new fe;if(e)for(let h=0,p=e.count;h<p;h+=3){let m=e.getX(h+0),b=e.getX(h+1),g=e.getX(h+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,b),o.fromBufferAttribute(t,g),u.subVectors(o,r),d.subVectors(s,r),u.cross(d),a.fromBufferAttribute(i,m),c.fromBufferAttribute(i,b),l.fromBufferAttribute(i,g),a.add(u),c.add(u),l.add(u),i.setXYZ(m,a.x,a.y,a.z),i.setXYZ(b,c.x,c.y,c.z),i.setXYZ(g,l.x,l.y,l.z)}else for(let h=0,p=t.count;h<p;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),o.fromBufferAttribute(t,h+2),u.subVectors(o,r),d.subVectors(s,r),u.cross(d),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)_i.fromBufferAttribute(e,t),_i.normalize(),e.setXYZ(t,_i.x,_i.y,_i.z)}toNonIndexed(){function e(a,c){let l=a.array,u=a.itemSize,d=a.normalized,h=new l.constructor(c.length*u),p=0,m=0;for(let b=0,g=c.length;b<g;b++){a.isInterleavedBufferAttribute?p=c[b]*a.data.stride+a.offset:p=c[b]*u;for(let y=0;y<u;y++)h[m++]=l[p++]}return new Jn(h,u,d)}if(this.index===null)return wt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,i);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,d=l.length;u<d;u++){let h=l[u],p=e(h,i);c.push(p)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let c in i){let l=i[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let d=0,h=l.length;d<h;d++){let p=l[d];u.push(p.toJSON(e.data))}u.length>0&&(s[c]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(t))}let r=e.morphAttributes;for(let l in r){let u=[],d=r[l];for(let h=0,p=d.length;h<p;h++)u.push(d[h].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,u=o.length;l<u;l++){let d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Uc=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Zh,this.updateRanges=[],this.version=0,this.uuid=ks()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=fp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=fp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function fp(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=ks()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var xn=new fe,Fo=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s,this._normalizationScale=e!==void 0?Vl(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)xn.fromBufferAttribute(this,t),xn.applyMatrix4(e),this.setXYZ(t,xn.x,xn.y,xn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)xn.fromBufferAttribute(this,t),xn.applyNormalMatrix(e),this.setXYZ(t,xn.x,xn.y,xn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)xn.fromBufferAttribute(this,t),xn.transformDirection(e),this.setXYZ(t,xn.x,xn.y,xn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Po("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Jn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Po("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):mm(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):gm(e,this.data.array)}},ph=new fe,z_=new fe,V_=new At,Un=class{constructor(e=new fe(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=ph.subVectors(i,t).cross(z_.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(ph),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||V_.getNormalMatrix(e),s=this.coplanarPoint(ph).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},G_=0,Xi=class extends wi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:G_++}),this.uuid=ks(),this.name="",this.type="Material",this.blending=Nr,this.side=_s,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ih,this.blendDst=Lh,this.blendEquation=Fs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ct(0,0,0),this.blendAlpha=0,this.depthFunc=xr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=rm,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Sc,this.stencilZFail=Sc,this.stencilZPass=Sc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){wt(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){wt(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ct().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Un().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new vt().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new vt().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Rr=class extends Xi{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ct(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},hr,So=new fe,fr=new fe,dr=new fe,pr=new vt,Mo=new vt,_m=new Bt,Qa=new fe,bo=new fe,ec=new fe,dp=new vt,mh=new vt,pp=new vt,Oo=class extends An{constructor(e=new Rr){if(super(),this.isSprite=!0,this.type="Sprite",hr===void 0){hr=new On;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Uc(t,5);hr.setIndex([0,1,2,0,2,3]),hr.setAttribute("position",new Fo(i,3,0,!1)),hr.setAttribute("uv",new Fo(i,2,3,!1))}this.geometry=hr,this.material=e,this.center=new vt(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&xt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),fr.setFromMatrixScale(this.matrixWorld),_m.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),dr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&fr.multiplyScalar(-dr.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let o=this.center;tc(Qa.set(-.5,-.5,0),dr,o,fr,s,r),tc(bo.set(.5,-.5,0),dr,o,fr,s,r),tc(ec.set(.5,.5,0),dr,o,fr,s,r),dp.set(0,0),mh.set(1,0),pp.set(1,1);let a=e.ray.intersectTriangle(Qa,bo,ec,!1,So);if(a===null&&(tc(bo.set(-.5,.5,0),dr,o,fr,s,r),mh.set(0,1),a=e.ray.intersectTriangle(Qa,ec,bo,!1,So),a===null))return;let c=e.ray.origin.distanceTo(So);c<e.near||c>e.far||t.push({distance:c,point:So.clone(),uv:Er.getInterpolation(So,Qa,bo,ec,dp,mh,pp,new vt),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function tc(n,e,t,i,s,r){pr.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(Mo.x=r*pr.x-s*pr.y,Mo.y=s*pr.x+r*pr.y):Mo.copy(pr),n.copy(e),n.x+=Mo.x,n.y+=Mo.y,n.applyMatrix4(_m)}var Gi=new fe,gh=new fe,nc=new fe,ic=new fe,Bo=class{constructor(e=new fe,t=new fe(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Gi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Gi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Gi.copy(this.origin).addScaledVector(this.direction,t),Gi.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){gh.copy(e).add(t).multiplyScalar(.5),nc.copy(t).sub(e).normalize(),ic.copy(this.origin).sub(gh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(nc),a=ic.dot(this.direction),c=-ic.dot(nc),l=ic.lengthSq(),u=Math.abs(1-o*o),d,h,p,m;if(u>0)if(d=o*c-a,h=o*a-c,m=r*u,d>=0)if(h>=-m)if(h<=m){let b=1/u;d*=b,h*=b,p=d*(d+o*h+2*a)+h*(o*d+h+2*c)+l}else h=r,d=Math.max(0,-(o*h+a)),p=-d*d+h*(h+2*c)+l;else h=-r,d=Math.max(0,-(o*h+a)),p=-d*d+h*(h+2*c)+l;else h<=-m?(d=Math.max(0,-(-o*r+a)),h=d>0?-r:Math.min(Math.max(-r,-c),r),p=-d*d+h*(h+2*c)+l):h<=m?(d=0,h=Math.min(Math.max(-r,-c),r),p=h*(h+2*c)+l):(d=Math.max(0,-(o*r+a)),h=d>0?r:Math.min(Math.max(-r,-c),r),p=-d*d+h*(h+2*c)+l);else h=o>0?-r:r,d=Math.max(0,-(o*h+a)),p=-d*d+h*(h+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(gh).addScaledVector(nc,h),p}intersectSphere(e,t){if(e.radius<0)return null;Gi.subVectors(e.center,this.origin);let i=Gi.dot(this.direction),s=Gi.dot(Gi)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return l>=0?(i=(e.min.x-h.x)*l,s=(e.max.x-h.x)*l):(i=(e.max.x-h.x)*l,s=(e.min.x-h.x)*l),u>=0?(r=(e.min.y-h.y)*u,o=(e.max.y-h.y)*u):(r=(e.max.y-h.y)*u,o=(e.min.y-h.y)*u),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(e.min.z-h.z)*d,c=(e.max.z-h.z)*d):(a=(e.max.z-h.z)*d,c=(e.min.z-h.z)*d),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Gi)!==null}intersectTriangle(e,t,i,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,u=a.z,d=e.x-o.x,h=e.y-o.y,p=e.z-o.z,m=t.x-o.x,b=t.y-o.y,g=t.z-o.z,y=i.x-o.x,S=i.y-o.y,L=i.z-o.z,E=Math.abs(c),C=Math.abs(l),R=Math.abs(u),f,_,M,A,D,B,I,U,V,O,F,W;if(E>=C&&E>=R?(M=c,B=d,V=m,W=y,c>=0?(f=l,_=u,A=h,D=p,I=b,U=g,O=S,F=L):(f=u,_=l,A=p,D=h,I=g,U=b,O=L,F=S)):C>=R?(M=l,B=h,V=b,W=S,l>=0?(f=u,_=c,A=p,D=d,I=g,U=m,O=L,F=y):(f=c,_=u,A=d,D=p,I=m,U=g,O=y,F=L)):(M=u,B=p,V=g,W=L,u>=0?(f=c,_=l,A=d,D=h,I=m,U=b,O=y,F=S):(f=l,_=c,A=h,D=d,I=b,U=m,O=S,F=y)),M===0)return null;let G=f/M,Z=_/M,Se=1/M,be=A-G*B,qe=D-Z*B,he=I-G*V,oe=U-Z*V,Ae=O-G*W,Te=F-Z*W,Ce=Ae*oe-Te*he,Ve=be*Te-qe*Ae,te=he*qe-oe*be;if(s){if(Ce<0||Ve<0||te<0)return null}else if((Ce<0||Ve<0||te<0)&&(Ce>0||Ve>0||te>0))return null;let ae=Ce+Ve+te;if(ae===0)return null;let xe=Se*(Ce*B+Ve*V+te*W);return(ae>0?xe<0:xe>0)?null:this.at(xe/ae,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},fs=class extends Xi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wi,this.combine=el,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},mp=new Bt,Ds=new Bo,sc=new hs,gp=new fe,rc=new fe,oc=new fe,ac=new fe,yp=new fe,_p=new fe,vp=new fe,cc=new vt,lc=new vt,uc=new vt,yh=new qt,hc=new qt,xp=new fe,fc=new fe,Tn=class extends An{constructor(e=new On,t=new fs){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,i){let s=this.geometry,r=s.attributes[e],o=s.morphAttributes[e],a=s.morphTargetsRelative;i.fromBufferAttribute(r,t);let c=this.morphTargetInfluences;if(o&&c){hc.setScalar(0);for(let l=0,u=o.length;l<u;l++){let d=c[l];d!==0&&(yh.fromBufferAttribute(o[l],t),a?hc.addScaledVector(yh,d):hc.addScaledVector(yh.sub(i),d))}i.add(hc)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),sc.copy(i.boundingSphere),sc.applyMatrix4(r),Ds.copy(e.ray).recast(e.near),!(sc.containsPoint(Ds.origin)===!1&&(Ds.intersectSphere(sc,gp)===null||Ds.origin.distanceToSquared(gp)>(e.far-e.near)**2))&&(mp.copy(r).invert(),Ds.copy(e.ray).applyMatrix4(mp),!(i.boundingBox!==null&&Ds.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ds)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,h=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,b=h.length;m<b;m++){let g=h[m],y=o[g.materialIndex],S=Math.max(g.start,p.start),L=Math.min(a.count,Math.min(g.start+g.count,p.start+p.count));for(let E=S,C=L;E<C;E+=3){let R=a.getX(E),f=a.getX(E+1),_=a.getX(E+2);s=dc(this,y,e,i,l,u,d,R,f,_),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),b=Math.min(a.count,p.start+p.count);for(let g=m,y=b;g<y;g+=3){let S=a.getX(g),L=a.getX(g+1),E=a.getX(g+2);s=dc(this,o,e,i,l,u,d,S,L,E),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let m=0,b=h.length;m<b;m++){let g=h[m],y=o[g.materialIndex],S=Math.max(g.start,p.start),L=Math.min(c.count,Math.min(g.start+g.count,p.start+p.count));for(let E=S,C=L;E<C;E+=3){let R=E,f=E+1,_=E+2;s=dc(this,y,e,i,l,u,d,R,f,_),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),b=Math.min(c.count,p.start+p.count);for(let g=m,y=b;g<y;g+=3){let S=g,L=g+1,E=g+2;s=dc(this,o,e,i,l,u,d,S,L,E),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function H_(n,e,t,i,s,r,o,a){let c;if(e.side===En?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,e.side===_s,a),c===null)return null;fc.copy(a),fc.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(fc);return l<t.near||l>t.far?null:{distance:l,point:fc.clone(),object:n}}function dc(n,e,t,i,s,r,o,a,c,l){n.getVertexAttribute("position",a,rc),n.getVertexAttribute("position",c,oc),n.getVertexAttribute("position",l,ac);let u=H_(n,e,t,i,rc,oc,ac,xp);if(u){let d=new fe;Er.getBarycoord(xp,rc,oc,ac,d),s&&(n.getVertexAttribute("uv",a,cc),n.getVertexAttribute("uv",c,lc),n.getVertexAttribute("uv",l,uc),u.uv=new vt().addScaledVector(cc,d.x).addScaledVector(lc,d.y).addScaledVector(uc,d.z)),r&&(n.getVertexAttribute("uv1",a,cc),n.getVertexAttribute("uv1",c,lc),n.getVertexAttribute("uv1",l,uc),u.uv1=new vt().addScaledVector(cc,d.x).addScaledVector(lc,d.y).addScaledVector(uc,d.z)),o&&(n.getVertexAttribute("normal",a,yp),n.getVertexAttribute("normal",c,_p),n.getVertexAttribute("normal",l,vp),u.normal=new fe().addScaledVector(yp,d.x).addScaledVector(_p,d.y).addScaledVector(vp,d.z),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let h={a,b:c,c:l,normal:new fe,materialIndex:0};Er.getNormal(rc,oc,ac,h.normal),u.face=h,u.barycoord=d}return u}var ko=class extends wn{constructor(e=null,t=1,i=1,s,r,o,a,c,l=Qt,u=Qt,d,h){super(null,o,a,c,l,u,s,r,d,h),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var zo=class extends Jn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},mr=new Bt,Sp=new Bt,pc=[],Mp=new Ti,W_=new Bt,wo=new Tn,Ao=new hs,Cr=class extends Tn{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new zo(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,W_)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ti),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,mr),Mp.copy(e.boundingBox).applyMatrix4(mr),this.boundingBox.union(Mp)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new hs),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,mr),Ao.copy(e.boundingSphere).applyMatrix4(mr),this.boundingSphere.union(Ao)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=e*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(wo.geometry=this.geometry,wo.material=this.material,wo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ao.copy(this.boundingSphere),Ao.applyMatrix4(i),e.ray.intersectsSphere(Ao)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,mr),Sp.multiplyMatrices(i,mr),wo.matrixWorld=Sp,wo.raycast(e,pc);for(let o=0,a=pc.length;o<a;o++){let c=pc[o];c.instanceId=r,c.object=this,t.push(c)}pc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new zo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new ko(new Float32Array(s*this.count),s,this.count,rl,zn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<i.length;l++)o+=i[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;return r[c]=a,r.set(i,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Ns=new hs,X_=new vt(.5,.5),mc=new fe,ds=class{constructor(e=new Un,t=new Un,i=new Un,s=new Un,r=new Un,o=new Un){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=$n,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],l=r[3],u=r[4],d=r[5],h=r[6],p=r[7],m=r[8],b=r[9],g=r[10],y=r[11],S=r[12],L=r[13],E=r[14],C=r[15];if(s[0].setComponents(l-o,p-u,y-m,C-S).normalize(),s[1].setComponents(l+o,p+u,y+m,C+S).normalize(),s[2].setComponents(l+a,p+d,y+b,C+L).normalize(),s[3].setComponents(l-a,p-d,y-b,C-L).normalize(),i)s[4].setComponents(c,h,g,E).normalize(),s[5].setComponents(l-c,p-h,y-g,C-E).normalize();else if(s[4].setComponents(l-c,p-h,y-g,C-E).normalize(),t===$n)s[5].setComponents(l+c,p+h,y+g,C+E).normalize();else if(t===Mr)s[5].setComponents(c,h,g,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ns.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ns.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ns)}intersectsSprite(e){Ns.center.set(0,0,0);let t=X_.distanceTo(e.center);return Ns.radius=.7071067811865476+t,Ns.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ns)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(mc.x=s.normal.x>0?e.max.x:e.min.x,mc.y=s.normal.y>0?e.max.y:e.min.y,mc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(mc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},bp=new Bt,Fc=class n{constructor(){this.coordinateSystem=$n,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];bp.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new ds),i[s].setFromProjectionMatrix(bp,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ds),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var Vo=class extends wn{constructor(e=[],t=$i,i,s,r,o,a,c,l,u){super(e,t,i,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Pr=class extends wn{constructor(e,t,i,s,r,o,a,c,l){super(e,t,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var qi=class extends wn{constructor(e,t,i=ci,s,r,o,a=Qt,c=Qt,l,u=bi,d=1){if(u!==bi&&u!==Pi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:e,height:t,depth:d};super(h,s,r,o,a,c,u,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new wr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Go=class extends qi{constructor(e,t=ci,i=$i,s,r,o=Qt,a=Qt,c,l=bi){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,i,s,r,o,a,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ho=class extends wn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ps=class n extends On{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],u=[],d=[],h=0,p=0;m("z","y","x",-1,-1,i,t,e,o,r,0),m("z","y","x",1,-1,i,t,-e,o,r,1),m("x","z","y",1,1,e,i,t,s,o,2),m("x","z","y",1,-1,e,i,-t,s,o,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new Zt(l,3)),this.setAttribute("normal",new Zt(u,3)),this.setAttribute("uv",new Zt(d,2));function m(b,g,y,S,L,E,C,R,f,_,M){let A=E/f,D=C/_,B=E/2,I=C/2,U=R/2,V=f+1,O=_+1,F=0,W=0,G=new fe;for(let Z=0;Z<O;Z++){let Se=Z*D-I;for(let be=0;be<V;be++){let qe=be*A-B;G[b]=qe*S,G[g]=Se*L,G[y]=U,l.push(G.x,G.y,G.z),G[b]=0,G[g]=0,G[y]=R>0?1:-1,u.push(G.x,G.y,G.z),d.push(be/f),d.push(1-Z/_),F+=1}}for(let Z=0;Z<_;Z++)for(let Se=0;Se<f;Se++){let be=h+Se+V*Z,qe=h+Se+V*(Z+1),he=h+(Se+1)+V*(Z+1),oe=h+(Se+1)+V*Z;c.push(be,qe,oe),c.push(qe,he,oe),W+=6}a.addGroup(p,W,M),p+=W,h+=F}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Wo=class n extends On{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],c=[],l=new fe,u=new vt;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let d=0,h=3;d<=t;d++,h+=3){let p=i+d/t*s;l.x=e*Math.cos(p),l.y=e*Math.sin(p),o.push(l.x,l.y,l.z),a.push(0,0,1),u.x=(o[h]/e+1)/2,u.y=(o[h+1]/e+1)/2,c.push(u.x,u.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new Zt(o,3)),this.setAttribute("normal",new Zt(a,3)),this.setAttribute("uv",new Zt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Yi=class n extends On{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let u=[],d=[],h=[],p=[],m=0,b=[],g=i/2,y=0;S(),o===!1&&(e>0&&L(!0),t>0&&L(!1)),this.setIndex(u),this.setAttribute("position",new Zt(d,3)),this.setAttribute("normal",new Zt(h,3)),this.setAttribute("uv",new Zt(p,2));function S(){let E=new fe,C=new fe,R=0,f=(t-e)/i;for(let _=0;_<=r;_++){let M=[],A=_/r,D=A*(t-e)+e;for(let B=0;B<=s;B++){let I=B/s,U=I*c+a,V=Math.sin(U),O=Math.cos(U);C.x=D*V,C.y=-A*i+g,C.z=D*O,d.push(C.x,C.y,C.z),E.set(V,f,O).normalize(),h.push(E.x,E.y,E.z),p.push(I,1-A),M.push(m++)}b.push(M)}for(let _=0;_<s;_++)for(let M=0;M<r;M++){let A=b[M][_],D=b[M+1][_],B=b[M+1][_+1],I=b[M][_+1];(e>0||M!==0)&&(u.push(A,D,I),R+=3),(t>0||M!==r-1)&&(u.push(D,B,I),R+=3)}l.addGroup(y,R,0),y+=R}function L(E){let C=m,R=new vt,f=new fe,_=0,M=E===!0?e:t,A=E===!0?1:-1;for(let B=1;B<=s;B++)d.push(0,g*A,0),h.push(0,A,0),p.push(.5,.5),m++;let D=m;for(let B=0;B<=s;B++){let U=B/s*c+a,V=Math.cos(U),O=Math.sin(U);f.x=M*O,f.y=g*A,f.z=M*V,d.push(f.x,f.y,f.z),h.push(0,A,0),R.x=V*.5+.5,R.y=O*.5*A+.5,p.push(R.x,R.y),m++}for(let B=0;B<s;B++){let I=C+B,U=D+B;E===!0?u.push(U,U+1,I):u.push(U+1,U,I),_+=3}l.addGroup(y,_,E===!0?1:2),y+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Xo=class n extends Yi{constructor(e=1,t=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Oc=class n extends On{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],o=[];a(s),l(i),u(),this.setAttribute("position",new Zt(r,3)),this.setAttribute("normal",new Zt(r.slice(),3)),this.setAttribute("uv",new Zt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(S){let L=new fe,E=new fe,C=new fe;for(let R=0;R<t.length;R+=3)p(t[R+0],L),p(t[R+1],E),p(t[R+2],C),c(L,E,C,S)}function c(S,L,E,C){let R=C+1,f=[];for(let _=0;_<=R;_++){f[_]=[];let M=S.clone().lerp(E,_/R),A=L.clone().lerp(E,_/R),D=R-_;for(let B=0;B<=D;B++)B===0&&_===R?f[_][B]=M:f[_][B]=M.clone().lerp(A,B/D)}for(let _=0;_<R;_++)for(let M=0;M<2*(R-_)-1;M++){let A=Math.floor(M/2);M%2===0?(h(f[_][A+1]),h(f[_+1][A]),h(f[_][A])):(h(f[_][A+1]),h(f[_+1][A+1]),h(f[_+1][A]))}}function l(S){let L=new fe;for(let E=0;E<r.length;E+=3)L.x=r[E+0],L.y=r[E+1],L.z=r[E+2],L.normalize().multiplyScalar(S),r[E+0]=L.x,r[E+1]=L.y,r[E+2]=L.z}function u(){let S=new fe;for(let L=0;L<r.length;L+=3){S.x=r[L+0],S.y=r[L+1],S.z=r[L+2];let E=g(S)/2/Math.PI+.5,C=y(S)/Math.PI+.5;o.push(E,1-C)}m(),d()}function d(){for(let S=0;S<o.length;S+=6){let L=o[S+0],E=o[S+2],C=o[S+4],R=Math.max(L,E,C),f=Math.min(L,E,C);R>.9&&f<.1&&(L<.2&&(o[S+0]+=1),E<.2&&(o[S+2]+=1),C<.2&&(o[S+4]+=1))}}function h(S){r.push(S.x,S.y,S.z)}function p(S,L){let E=S*3;L.x=e[E+0],L.y=e[E+1],L.z=e[E+2]}function m(){let S=new fe,L=new fe,E=new fe,C=new fe,R=new vt,f=new vt,_=new vt;for(let M=0,A=0;M<r.length;M+=9,A+=6){S.set(r[M+0],r[M+1],r[M+2]),L.set(r[M+3],r[M+4],r[M+5]),E.set(r[M+6],r[M+7],r[M+8]),R.set(o[A+0],o[A+1]),f.set(o[A+2],o[A+3]),_.set(o[A+4],o[A+5]),C.copy(S).add(L).add(E).divideScalar(3);let D=g(C);b(R,A+0,S,D),b(f,A+2,L,D),b(_,A+4,E,D)}}function b(S,L,E,C){C<0&&S.x===1&&(o[L]=S.x-1),E.x===0&&E.z===0&&(o[L]=C/2/Math.PI+.5)}function g(S){return Math.atan2(S.z,-S.x)}function y(S){return Math.atan2(-S.y,Math.sqrt(S.x*S.x+S.z*S.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.detail)}};var Ir=class n extends Oc{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var qo=class n extends On{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),c=Math.floor(s),l=a+1,u=c+1,d=e/a,h=t/c,p=[],m=[],b=[],g=[];for(let y=0;y<u;y++){let S=y*h-o;for(let L=0;L<l;L++){let E=L*d-r;m.push(E,-S,0),b.push(0,0,1),g.push(L/a),g.push(1-y/c)}}for(let y=0;y<c;y++)for(let S=0;S<a;S++){let L=S+l*y,E=S+l*(y+1),C=S+1+l*(y+1),R=S+1+l*y;p.push(L,E,R),p.push(E,C,R)}this.setIndex(p),this.setAttribute("position",new Zt(m,3)),this.setAttribute("normal",new Zt(b,3)),this.setAttribute("uv",new Zt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Yo=class n extends On{constructor(e=.5,t=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);let a=[],c=[],l=[],u=[],d=e,h=(t-e)/s,p=new fe,m=new vt;for(let b=0;b<=s;b++){for(let g=0;g<=i;g++){let y=r+g/i*o;p.x=d*Math.cos(y),p.y=d*Math.sin(y),c.push(p.x,p.y,p.z),l.push(0,0,1),m.x=(p.x/t+1)/2,m.y=(p.y/t+1)/2,u.push(m.x,m.y)}d+=h}for(let b=0;b<s;b++){let g=b*(i+1);for(let y=0;y<i;y++){let S=y+g,L=S,E=S+i+1,C=S+i+2,R=S+1;a.push(L,E,R),a.push(E,C,R)}}this.setIndex(a),this.setAttribute("position",new Zt(c,3)),this.setAttribute("normal",new Zt(l,3)),this.setAttribute("uv",new Zt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};function zs(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(wp(s))s.isRenderTargetTexture?(wt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(wp(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function pn(n){let e={};for(let t=0;t<n.length;t++){let i=zs(n[t]);for(let s in i)e[s]=i[s]}return e}function wp(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function q_(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Qh(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Nt.workingColorSpace}var vm={clone:zs,merge:pn},Y_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,$_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ei=class extends Xi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Y_,this.fragmentShader=$_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=zs(e.uniforms),this.uniformsGroups=q_(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new Ct().setHex(s.value);break;case"v2":this.uniforms[i].value=new vt().fromArray(s.value);break;case"v3":this.uniforms[i].value=new fe().fromArray(s.value);break;case"v4":this.uniforms[i].value=new qt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new At().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Bt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Bc=class extends Ei{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Bn=class extends Xi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ct(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=kl,this.normalScale=new vt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wi,this.combine=el,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},kc=class extends Xi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=im,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},zc=class extends Xi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function gr(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function gc(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var ms=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let c=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Vc=class extends ms{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:xh,endingEnd:xh}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Sh:r=e,a=2*t-i;break;case Mh:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(c===void 0)switch(this.getSettings_().endingEnd){case Sh:o=e,c=2*i-t;break;case Mh:o=1,c=i+s[1]-s[0];break;default:o=e-1,c=t}let l=(i-t)*.5,u=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-i),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,p=this._weightNext,m=(i-t)/(s-t),b=m*m,g=b*m,y=-h*g+2*h*b-h*m,S=(1+h)*g+(-1.5-2*h)*b+(-.5+h)*m+1,L=(-1-p)*g+(1.5+p)*b+.5*m,E=p*g-p*b;for(let C=0;C!==a;++C)r[C]=y*o[u+C]+S*o[l+C]+L*o[c+C]+E*o[d+C];return r}},Gc=class extends ms{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=(i-t)/(s-t),d=1-u;for(let h=0;h!==a;++h)r[h]=o[l+h]*d+o[c+h]*u;return r}},Hc=class extends ms{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Wc=class extends ms{interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=this.inTangents,d=this.outTangents;if(!u||!d){let m=(i-t)/(s-t),b=1-m;for(let g=0;g!==a;++g)r[g]=o[l+g]*b+o[c+g]*m;return r}let h=a*2,p=e-1;for(let m=0;m!==a;++m){let b=o[l+m],g=o[c+m],y=p*h+m*2,S=d[y],L=d[y+1],E=e*h+m*2,C=u[E],R=u[E+1],f=K_(i,t,S,C,s);r[m]=xm(f,b,L,R,g)}return r}};function xm(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function J_(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function K_(n,e,t,i,s){let r=(n-e)/(s-e);for(let o=0;o<8;o++){let a=xm(r,e,t,i,s)-n;if(Math.abs(a)<1e-10)break;let c=J_(r,e,t,i,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var kn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=gr(t,this.TimeBufferType),this.values=gr(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:gr(e.times,Array),values:gr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),gc(e.settings)&&(i.settings={inTangents:gr(e.settings.inTangents,Array),outTangents:gr(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Hc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Gc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Vc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Wc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case To:t=this.InterpolantFactoryMethodDiscrete;break;case Pc:t=this.InterpolantFactoryMethodLinear;break;case xc:t=this.InterpolantFactoryMethodSmooth;break;case vh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return wt("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return To;case this.InterpolantFactoryMethodLinear:return Pc;case this.InterpolantFactoryMethodSmooth:return xc;case this.InterpolantFactoryMethodBezier:return vh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;gc(this.settings)&&(Ap(this.settings.inTangents,e),Ap(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;gc(this.settings)&&(Tp(this.settings.inTangents,e),Tp(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(xt("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(xt("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=i[a];if(typeof c=="number"&&isNaN(c)){xt("KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){xt("KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&w_(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){xt("KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===xc,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],u=e[a+1];if(l!==u&&(a!==1||l!==e[0]))if(s)c=!0;else{let d=a*i,h=d-i,p=d+i;for(let m=0;m!==i;++m){let b=t[d+m];if(b!==t[h+m]||b!==t[p+m]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let d=a*i,h=o*i;for(let p=0;p!==i;++p)t[h+p]=t[d+p]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,c=o*i,l=0;l!==i;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,gc(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Ap(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function Tp(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}kn.prototype.ValueTypeName="";kn.prototype.TimeBufferType=Float32Array;kn.prototype.ValueBufferType=Float32Array;kn.prototype.DefaultInterpolation=Pc;var gs=class extends kn{constructor(e,t,i){super(e,t,i)}};gs.prototype.ValueTypeName="bool";gs.prototype.ValueBufferType=Array;gs.prototype.DefaultInterpolation=To;gs.prototype.InterpolantFactoryMethodLinear=void 0;gs.prototype.InterpolantFactoryMethodSmooth=void 0;var Xc=class extends kn{constructor(e,t,i,s){super(e,t,i,s)}};Xc.prototype.ValueTypeName="color";var qc=class extends kn{constructor(e,t,i,s){super(e,t,i,s)}};qc.prototype.ValueTypeName="number";var Yc=class extends ms{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(i-t)/(s-t),l=e*a;for(let u=l+a;l!==u;l+=4)Ai.slerpFlat(r,0,o,l-a,o,l,c);return r}},$o=class extends kn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Yc(this.times,this.values,this.getValueSize(),e)}};$o.prototype.ValueTypeName="quaternion";$o.prototype.InterpolantFactoryMethodSmooth=void 0;var ys=class extends kn{constructor(e,t,i){super(e,t,i)}};ys.prototype.ValueTypeName="string";ys.prototype.ValueBufferType=Array;ys.prototype.DefaultInterpolation=To;ys.prototype.InterpolantFactoryMethodLinear=void 0;ys.prototype.InterpolantFactoryMethodSmooth=void 0;var $c=class extends kn{constructor(e,t,i,s){super(e,t,i,s)}};$c.prototype.ValueTypeName="vector";var Jc=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,d){return l.push(u,d),this},this.removeHandler=function(u){let d=l.indexOf(u);return d!==-1&&l.splice(d,2),this},this.getHandler=function(u){for(let d=0,h=l.length;d<h;d+=2){let p=l[d],m=l[d+1];if(p.global&&(p.lastIndex=0),p.test(u))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Sm=new Jc,Kc=class{constructor(e){this.manager=e!==void 0?e:Sm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Kc.DEFAULT_MATERIAL_NAME="__DEFAULT";var Jo=class extends An{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ct(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Ko=class extends Jo{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(An.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ct(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},_h=new Bt,Ep=new fe,Rp=new fe,Zc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new vt(512,512),this.mapType=Pn,this.map=null,this.mapPass=null,this.matrix=new Bt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ds,this._frameExtents=new vt(1,1),this._viewportCount=1,this._viewports=[new qt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Ep.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ep),Rp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Rp),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){_h.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(_h,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;e.coordinateSystem===Mr||e.reversedDepth?t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),t.multiply(_h)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},yc=new fe,_c=new Ai,vi=new fe,Zo=class extends An{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Bt,this.projectionMatrix=new Bt,this.projectionMatrixInverse=new Bt,this.coordinateSystem=$n,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(yc,_c,vi),vi.x===1&&vi.y===1&&vi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(yc,_c,vi.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){let s=super.updateWorldMatrix(e,t,i);return this.matrixWorld.decompose(yc,_c,vi),vi.x===1&&vi.y===1&&vi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(yc,_c,vi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},us=new fe,Cp=new vt,Pp=new vt,Mn=class extends Zo{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ic*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan($u*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ic*2*Math.atan(Math.tan($u*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){us.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(us.x,us.y).multiplyScalar(-e/us.z),us.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(us.x,us.y).multiplyScalar(-e/us.z)}getViewSize(e,t){return this.getViewBounds(e,Cp,Pp),t.subVectors(Pp,Cp)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan($u*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var jo=class extends Zo{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},bh=class extends Zc{constructor(){super(new jo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Qo=class extends Jo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(An.DEFAULT_UP),this.updateMatrix(),this.target=new An,this.shadow=new bh}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var yr=-90,_r=1,Lr=class extends An{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Mn(yr,_r,e,t);s.layers=this.layers,this.add(s);let r=new Mn(yr,_r,e,t);r.layers=this.layers,this.add(r);let o=new Mn(yr,_r,e,t);o.layers=this.layers,this.add(o);let a=new Mn(yr,_r,e,t);a.layers=this.layers,this.add(a);let c=new Mn(yr,_r,e,t);c.layers=this.layers,this.add(c);let l=new Mn(yr,_r,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===$n)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Mr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,u]=this.children,d=e.getRenderTarget(),h=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let b=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(i,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),i.texture.mipmapsAutoUpdate=b,e.setRenderTarget(i,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(d,h,p),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},jc=class extends Mn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var ef="\\[\\]\\.:\\/",Z_=new RegExp("["+ef+"]","g"),tf="[^"+ef+"]",j_="[^"+ef.replace("\\.","")+"]",Q_=/((?:WC+[\/:])*)/.source.replace("WC",tf),ev=/(WCOD+)?/.source.replace("WCOD",j_),tv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",tf),nv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",tf),iv=new RegExp("^"+Q_+ev+tv+nv+"$"),sv=["material","materials","bones","map"],vc=["__proto__","constructor","prototype"],wh=class{constructor(e,t,i){let s=i||$t.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},$t=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Z_,"")}static parseTrackName(e){let t=iv.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);sv.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=i(a.children);if(c)return c}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){wt("PropertyBinding: No target node found for track: "+this.path+".");return}if(vc.includes(i)||vc.includes(t.objectIndex)||vc.includes(s)||vc.includes(r)){xt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let l=t.objectIndex;switch(i){case"materials":if(!e.material){xt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){xt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){xt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){xt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){xt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){xt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(l!==void 0){if(e[l]===void 0){xt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;xt("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){xt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){xt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(o[r]===void 0){xt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};$t.Composite=wh;$t.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};$t.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};$t.prototype.GetterByBindingType=[$t.prototype._getValue_direct,$t.prototype._getValue_array,$t.prototype._getValue_arrayElement,$t.prototype._getValue_toArray];$t.prototype.SetterByBindingTypeAndVersioning=[[$t.prototype._setValue_direct,$t.prototype._setValue_direct_setNeedsUpdate,$t.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[$t.prototype._setValue_array,$t.prototype._setValue_array_setNeedsUpdate,$t.prototype._setValue_array_setMatrixWorldNeedsUpdate],[$t.prototype._setValue_arrayElement,$t.prototype._setValue_arrayElement_setNeedsUpdate,$t.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[$t.prototype._setValue_fromArray,$t.prototype._setValue_fromArray_setNeedsUpdate,$t.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var nT=new Float32Array(1);var Ip=new Bt,ea=class{constructor(e,t,i=0,s=1/0){this.ray=new Bo(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new Ar,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):xt("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Ip.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ip),this}intersectObject(e,t=!0,i=[]){return Ah(e,this,i,t),i.sort(Lp),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)Ah(e[s],this,i,t);return i.sort(Lp),i}};function Lp(n,e){return n.distance-e.distance}function Ah(n,e,t,i){let s=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let o=0,a=r.length;o<a;o++)Ah(r[o],e,t,!0)}}var cf=class cf{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};cf.prototype.isMatrix2=!0;var Th=cf;function nf(n,e,t,i){let s=rv(i);switch(t){case qh:return n*e;case rl:return n*e/s.components*s.byteLength;case ol:return n*e/s.components*s.byteLength;case xs:return n*e*2/s.components*s.byteLength;case al:return n*e*2/s.components*s.byteLength;case Yh:return n*e*3/s.components*s.byteLength;case ui:return n*e*4/s.components*s.byteLength;case cl:return n*e*4/s.components*s.byteLength;case sa:case ra:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case oa:case aa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ul:case fl:return Math.max(n,16)*Math.max(e,8)/4;case ll:case hl:return Math.max(n,8)*Math.max(e,8)/2;case dl:case pl:case gl:case yl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ml:case ca:case _l:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case vl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case xl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Sl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Ml:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case bl:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case wl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Al:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Tl:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case El:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Rl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Cl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Pl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Il:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Ll:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Dl:case Nl:case Ul:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Fl:case Ol:return Math.ceil(n/4)*Math.ceil(e/4)*8;case la:case Bl:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function rv(n){switch(n){case Pn:case Gh:return{byteLength:1,components:1};case Ur:case Hh:case li:return{byteLength:2,components:1};case il:case sl:return{byteLength:2,components:4};case ci:case nl:case zn:return{byteLength:4,components:1};case Wh:case Xh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?wt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Hm(){let n=null,e=!1,t=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function av(n){let e=new WeakMap;function t(c,l){let u=c.array,d=c.usage,h=u.byteLength,p=n.createBuffer();n.bindBuffer(l,p),n.bufferData(l,u,d),c.onUploadCallback();let m;if(u instanceof Float32Array)m=n.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)m=n.HALF_FLOAT;else if(u instanceof Uint16Array)m=n.UNSIGNED_SHORT;else if(u instanceof Int16Array)m=n.SHORT;else if(u instanceof Uint32Array)m=n.UNSIGNED_INT;else if(u instanceof Int32Array)m=n.INT;else if(u instanceof Int8Array)m=n.BYTE;else if(u instanceof Uint8Array)m=n.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)m=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:p,type:m,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:h}}function i(c,l,u){let d=l.array,h=l.updateRanges;if(n.bindBuffer(u,c),h.length===0)n.bufferSubData(u,0,d);else{h.sort(s);let p=0;for(let m=1;m<h.length;m++){let b=h[p],g=h[m];g.start<=b.start+b.count+1?b.count=Math.max(b.count,g.start+g.count-b.start):(++p,h[p]=g)}h.length=p+1;for(let m=0,b=h.length;m<b;m++){let g=h[m];n.bufferSubData(u,g.start*d.BYTES_PER_ELEMENT,d,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=e.get(c);l&&(n.deleteBuffer(l.buffer),e.delete(c))}function a(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let d=e.get(c);(!d||d.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let u=e.get(c);if(u===void 0)e.set(c,t(c,l));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(u.buffer,c,l),u.version=c.version}}return{get:r,remove:o,update:a}}var cv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,lv=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,uv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,hv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,fv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,dv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,pv=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,mv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,gv=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,yv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,_v=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,vv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,xv=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Sv=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Mv=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,bv=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,wv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Av=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Tv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ev=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Rv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Cv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Pv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Iv=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Lv=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Dv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Nv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Uv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Fv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ov="gl_FragColor = linearToOutputTexel( gl_FragColor );",Bv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,kv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,zv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Vv=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Gv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Hv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Wv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,qv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Yv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,$v=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Jv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Kv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Zv=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,jv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Qv=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,ex=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,tx=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,nx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ix=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,sx=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,rx=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,ox=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,ax=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,cx=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lx=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,ux=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,hx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,fx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,px=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,mx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,gx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,yx=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,_x=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,vx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,xx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Sx=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Mx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bx=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,wx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ax=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Tx=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Ex=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Px=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ix=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Lx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Dx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Nx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ux=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Fx=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Ox=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Bx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,kx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,zx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Vx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Gx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Hx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Wx=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Xx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,qx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Yx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,$x=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Jx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Kx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Zx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,jx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Qx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,eS=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,tS=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,nS=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,iS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,sS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,rS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,oS=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,aS=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,cS=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,uS=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fS=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dS=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,pS=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,mS=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,gS=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,yS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,_S=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vS=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,xS=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,SS=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,MS=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bS=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,wS=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,AS=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,TS=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ES=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,RS=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,CS=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,PS=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,IS=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,LS=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,DS=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,NS=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,US=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,FS=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,OS=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,BS=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,kS=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,zS=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Pt={alphahash_fragment:cv,alphahash_pars_fragment:lv,alphamap_fragment:uv,alphamap_pars_fragment:hv,alphatest_fragment:fv,alphatest_pars_fragment:dv,aomap_fragment:pv,aomap_pars_fragment:mv,batching_pars_vertex:gv,batching_vertex:yv,begin_vertex:_v,beginnormal_vertex:vv,bsdfs:xv,iridescence_fragment:Sv,bumpmap_pars_fragment:Mv,clipping_planes_fragment:bv,clipping_planes_pars_fragment:wv,clipping_planes_pars_vertex:Av,clipping_planes_vertex:Tv,color_fragment:Ev,color_pars_fragment:Rv,color_pars_vertex:Cv,color_vertex:Pv,common:Iv,defaultnormal_vertex:Lv,displacementmap_pars_vertex:Dv,displacementmap_vertex:Nv,emissivemap_fragment:Uv,emissivemap_pars_fragment:Fv,colorspace_fragment:Ov,colorspace_pars_fragment:Bv,envmap_fragment:kv,envmap_common_pars_fragment:zv,envmap_pars_fragment:Vv,envmap_pars_vertex:Gv,envmap_physical_pars_fragment:Qv,envmap_vertex:Hv,fog_vertex:Wv,fog_pars_vertex:Xv,fog_fragment:qv,fog_pars_fragment:Yv,gradientmap_pars_fragment:$v,lightmap_pars_fragment:Jv,lights_lambert_fragment:Kv,lights_lambert_pars_fragment:Zv,lights_pars_begin:jv,lights_toon_fragment:ex,lights_toon_pars_fragment:tx,lights_phong_fragment:nx,lights_phong_pars_fragment:ix,lights_physical_fragment:sx,lights_physical_pars_fragment:rx,lights_fragment_begin:ox,lights_fragment_maps:ax,lights_fragment_end:cx,lightprobes_pars_fragment:lx,logdepthbuf_fragment:ux,logdepthbuf_pars_fragment:hx,logdepthbuf_pars_vertex:fx,logdepthbuf_vertex:dx,map_fragment:px,map_pars_fragment:mx,map_particle_fragment:gx,map_particle_pars_fragment:yx,metalnessmap_fragment:_x,metalnessmap_pars_fragment:vx,morphinstance_vertex:xx,morphcolor_vertex:Sx,morphnormal_vertex:Mx,morphtarget_pars_vertex:bx,morphtarget_vertex:wx,normal_fragment_begin:Ax,normal_fragment_maps:Tx,normal_pars_fragment:Ex,normal_pars_vertex:Rx,normal_vertex:Cx,normalmap_pars_fragment:Px,clearcoat_normal_fragment_begin:Ix,clearcoat_normal_fragment_maps:Lx,clearcoat_pars_fragment:Dx,iridescence_pars_fragment:Nx,opaque_fragment:Ux,packing:Fx,premultiplied_alpha_fragment:Ox,project_vertex:Bx,dithering_fragment:kx,dithering_pars_fragment:zx,roughnessmap_fragment:Vx,roughnessmap_pars_fragment:Gx,shadowmap_pars_fragment:Hx,shadowmap_pars_vertex:Wx,shadowmap_vertex:Xx,shadowmask_pars_fragment:qx,skinbase_vertex:Yx,skinning_pars_vertex:$x,skinning_vertex:Jx,skinnormal_vertex:Kx,specularmap_fragment:Zx,specularmap_pars_fragment:jx,tonemapping_fragment:Qx,tonemapping_pars_fragment:eS,transmission_fragment:tS,transmission_pars_fragment:nS,uv_pars_fragment:iS,uv_pars_vertex:sS,uv_vertex:rS,worldpos_vertex:oS,background_vert:aS,background_frag:cS,backgroundCube_vert:lS,backgroundCube_frag:uS,cube_vert:hS,cube_frag:fS,depth_vert:dS,depth_frag:pS,distance_vert:mS,distance_frag:gS,equirect_vert:yS,equirect_frag:_S,linedashed_vert:vS,linedashed_frag:xS,meshbasic_vert:SS,meshbasic_frag:MS,meshlambert_vert:bS,meshlambert_frag:wS,meshmatcap_vert:AS,meshmatcap_frag:TS,meshnormal_vert:ES,meshnormal_frag:RS,meshphong_vert:CS,meshphong_frag:PS,meshphysical_vert:IS,meshphysical_frag:LS,meshtoon_vert:DS,meshtoon_frag:NS,points_vert:US,points_frag:FS,shadow_vert:OS,shadow_frag:BS,sprite_vert:kS,sprite_frag:zS},fa=class extends Fn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Vo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new ps(5,5,5),r=new Ei({name:"CubemapFromEquirect",uniforms:zs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:En,blending:Us});r.uniforms.tEquirect.value=t;let o=new Tn(s,r),a=t.minFilter;return t.minFilter===Os&&(t.minFilter=bn),new Lr(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}},Wl=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Lr(1,10,null),this._boxMesh=new Tn(new ps(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let i;return e.mapping===$i||e.mapping===vs?(this._cubemapMaterial===null&&(this._cubemapMaterial=bm(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Mm(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(t,0,i),t}render(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=bm(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Mm(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Xl(n,e,t){return new fa(n,{minFilter:Os,generateMipmaps:e,type:li,colorSpace:Eo,depthBuffer:t})}function Or(n,e,t){return new Ei({name:n,uniforms:e,vertexShader:Pt.cube_vert,fragmentShader:t,side:En,blending:Us,depthTest:!1,depthWrite:!1})}function Mm(n){return Or(n+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function bm(n){return Or(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var VS=256,wm=256,GS=512,hf=class{constructor(e){this._cubeMapGenerator=new Wl(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,i=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(zl(6/r),16),VS),a=Math.min(2*o,wm),c=2/a,l=2/o,u=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);i!==null&&i.width!==o&&(i.dispose(),i=null),i===null&&(i=Xl(o,!1,!1),i.texture.minFilter=bn);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=HS());let h=this._blurMaterial.uniforms;return h.envMap.value=d.texture,h.falloff.value=-.5/(u*u),h.level.value=Math.log2(d.width/a),h.sourceSize.value=a,h.radius.value=o>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===$i||e.mapping===vs?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(zl(s),wm),GS);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Xl(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function HS(){return Or("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var tt={common:{diffuse:{value:new Ct(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new At},alphaMap:{value:null},alphaMapTransform:{value:new At},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new At}},envmap:{envMap:{value:null},envMapRotation:{value:new At},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new At}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new At}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new At},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new At},normalScale:{value:new vt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new At},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new At}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new At}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new At}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ct(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ct(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new At},alphaTest:{value:0},uvTransform:{value:new At}},sprite:{diffuse:{value:new Ct(16777215)},opacity:{value:1},center:{value:new vt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new At},alphaMap:{value:null},alphaMapTransform:{value:new At},alphaTest:{value:0}}},Li={basic:{uniforms:pn([tt.common,tt.specularmap,tt.envmap,tt.aomap,tt.lightmap,tt.fog]),vertexShader:Pt.meshbasic_vert,fragmentShader:Pt.meshbasic_frag},lambert:{uniforms:pn([tt.common,tt.specularmap,tt.envmap,tt.aomap,tt.lightmap,tt.emissivemap,tt.bumpmap,tt.normalmap,tt.displacementmap,tt.fog,tt.lights,{emissive:{value:new Ct(0)},envMapIntensity:{value:1}}]),vertexShader:Pt.meshlambert_vert,fragmentShader:Pt.meshlambert_frag},phong:{uniforms:pn([tt.common,tt.specularmap,tt.envmap,tt.aomap,tt.lightmap,tt.emissivemap,tt.bumpmap,tt.normalmap,tt.displacementmap,tt.fog,tt.lights,{emissive:{value:new Ct(0)},specular:{value:new Ct(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Pt.meshphong_vert,fragmentShader:Pt.meshphong_frag},standard:{uniforms:pn([tt.common,tt.envmap,tt.aomap,tt.lightmap,tt.emissivemap,tt.bumpmap,tt.normalmap,tt.displacementmap,tt.roughnessmap,tt.metalnessmap,tt.fog,tt.lights,{emissive:{value:new Ct(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Pt.meshphysical_vert,fragmentShader:Pt.meshphysical_frag},toon:{uniforms:pn([tt.common,tt.aomap,tt.lightmap,tt.emissivemap,tt.bumpmap,tt.normalmap,tt.displacementmap,tt.gradientmap,tt.fog,tt.lights,{emissive:{value:new Ct(0)}}]),vertexShader:Pt.meshtoon_vert,fragmentShader:Pt.meshtoon_frag},matcap:{uniforms:pn([tt.common,tt.bumpmap,tt.normalmap,tt.displacementmap,tt.fog,{matcap:{value:null}}]),vertexShader:Pt.meshmatcap_vert,fragmentShader:Pt.meshmatcap_frag},points:{uniforms:pn([tt.points,tt.fog]),vertexShader:Pt.points_vert,fragmentShader:Pt.points_frag},dashed:{uniforms:pn([tt.common,tt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Pt.linedashed_vert,fragmentShader:Pt.linedashed_frag},depth:{uniforms:pn([tt.common,tt.displacementmap]),vertexShader:Pt.depth_vert,fragmentShader:Pt.depth_frag},normal:{uniforms:pn([tt.common,tt.bumpmap,tt.normalmap,tt.displacementmap,{opacity:{value:1}}]),vertexShader:Pt.meshnormal_vert,fragmentShader:Pt.meshnormal_frag},sprite:{uniforms:pn([tt.sprite,tt.fog]),vertexShader:Pt.sprite_vert,fragmentShader:Pt.sprite_frag},background:{uniforms:{uvTransform:{value:new At},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Pt.background_vert,fragmentShader:Pt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new At}},vertexShader:Pt.backgroundCube_vert,fragmentShader:Pt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Pt.cube_vert,fragmentShader:Pt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Pt.equirect_vert,fragmentShader:Pt.equirect_frag},distance:{uniforms:pn([tt.common,tt.displacementmap,{referencePosition:{value:new fe},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Pt.distance_vert,fragmentShader:Pt.distance_frag},shadow:{uniforms:pn([tt.lights,tt.fog,{color:{value:new Ct(0)},opacity:{value:1}}]),vertexShader:Pt.shadow_vert,fragmentShader:Pt.shadow_frag}};Li.physical={uniforms:pn([Li.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new At},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new At},clearcoatNormalScale:{value:new vt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new At},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new At},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new At},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new At},sheen:{value:0},sheenColor:{value:new Ct(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new At},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new At},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new At},transmissionSamplerSize:{value:new vt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new At},attenuationDistance:{value:0},attenuationColor:{value:new Ct(0)},specularColor:{value:new Ct(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new At},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new At},anisotropyVector:{value:new vt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new At}}]),vertexShader:Pt.meshphysical_vert,fragmentShader:Pt.meshphysical_frag};var Gl={r:0,b:0,g:0},WS=new Bt,Wm=new At;Wm.set(-1,0,0,0,1,0,0,0,1);function XS(n,e,t,i,s,r){let o=new Ct(0),a=s===!0?0:1,c,l,u=null,d=0,h=null,p=new WeakMap,m=null;function b(C){let R=C.isScene===!0?C.background:null;if(R&&R.isTexture){let f=R.mapping;(f===$i||f===vs||f===na||f===ia)&&C.backgroundBlurriness>0&&R.isPMREMTexture===!1?R=g(C):R=e.get(R)}return R}function g(C){let R=C.background,f=p.get(C);f===void 0&&(f={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){f.texture.removeEventListener("dispose",f.onTextureDispose),f.texture=null,f.renderTarget.dispose(),f.renderTarget=null}},p.set(C,f));let _=C.backgroundBlurriness;if(f.texture!==R||f.version!==R.pmremVersion||f.blurriness!==_){let M=R.image;if(!(M&&(R.isCubeTexture===!0?M.length===6&&M.includes(void 0)===!1:M.height>0)))return null;m===null&&(m=new hf(n)),f.renderTarget=m.fromTexture(R,_,f.renderTarget),f.texture!==R&&(f.texture!==null&&f.texture.removeEventListener("dispose",f.onTextureDispose),R.addEventListener("dispose",f.onTextureDispose),f.texture=R),f.version=R.pmremVersion,f.blurriness=_}return f.renderTarget.texture}function y(C){let R=!1,f=b(C);f===null?L(o,a):f&&f.isColor&&(L(f,1),R=!0);let _=n.xr.getEnvironmentBlendMode();_==="additive"?t.buffers.color.setClear(0,0,0,1,r):_==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||R)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function S(C,R){let f=b(R);f&&f.isCubeTexture?(l===void 0&&(l=new Tn(new ps(1,1,1),new Ei({name:"BackgroundCubeMaterial",uniforms:zs(Li.backgroundCube.uniforms),vertexShader:Li.backgroundCube.vertexShader,fragmentShader:Li.backgroundCube.fragmentShader,side:En,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(_,M,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(l)),l.material.uniforms.envMap.value=f,l.material.uniforms.backgroundBlurriness.value=R.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=R.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(WS.makeRotationFromEuler(R.backgroundRotation)).transpose(),f.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Wm),l.material.toneMapped=Nt.getTransfer(f.colorSpace)!==Vt,(u!==f||d!==f.version||h!==n.toneMapping)&&(l.material.needsUpdate=!0,u=f,d=f.version,h=n.toneMapping),l.layers.enableAll(),C.unshift(l,l.geometry,l.material,0,0,null)):f&&f.isTexture&&(c===void 0&&(c=new Tn(new qo(2,2),new Ei({name:"BackgroundMaterial",uniforms:zs(Li.background.uniforms),vertexShader:Li.background.vertexShader,fragmentShader:Li.background.fragmentShader,side:_s,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=f,c.material.uniforms.backgroundIntensity.value=R.backgroundIntensity,c.material.toneMapped=Nt.getTransfer(f.colorSpace)!==Vt,f.matrixAutoUpdate===!0&&f.updateMatrix(),c.material.uniforms.uvTransform.value.copy(f.matrix),(u!==f||d!==f.version||h!==n.toneMapping)&&(c.material.needsUpdate=!0,u=f,d=f.version,h=n.toneMapping),c.layers.enableAll(),C.unshift(c,c.geometry,c.material,0,0,null))}function L(C,R){C.getRGB(Gl,Qh(n)),t.buffers.color.setClear(Gl.r,Gl.g,Gl.b,R,r)}function E(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return o},setClearColor:function(C,R=1){o.set(C),a=R,L(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(C){a=C,L(o,a)},render:y,addToRenderList:S,dispose:E}}function qS(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=h(null),r=s,o=!1;function a(D,B,I,U,V){let O=!1,F=d(D,U,I,B);r!==F&&(r=F,l(r.object)),O=p(D,U,I,V),O&&m(D,U,I,V),V!==null&&e.update(V,n.ELEMENT_ARRAY_BUFFER),(O||o)&&(o=!1,E(D,B,I,U),V!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function c(){return n.createVertexArray()}function l(D){return n.bindVertexArray(D)}function u(D){return n.deleteVertexArray(D)}function d(D,B,I,U){let V=U.wireframe===!0,O=i[B.id];O===void 0&&(O={},i[B.id]=O);let F=D.isInstancedMesh===!0?D.id:0,W=O[F];W===void 0&&(W={},O[F]=W);let G=W[I.id];G===void 0&&(G={},W[I.id]=G);let Z=G[V];return Z===void 0&&(Z=h(c()),G[V]=Z),Z}function h(D){let B=[],I=[],U=[];for(let V=0;V<t;V++)B[V]=0,I[V]=0,U[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:I,attributeDivisors:U,object:D,attributes:{},index:null}}function p(D,B,I,U){let V=r.attributes,O=B.attributes,F=0,W=I.getAttributes();for(let G in W)if(W[G].location>=0){let Se=V[G],be=O[G];if(be===void 0&&(G==="instanceMatrix"&&D.instanceMatrix&&(be=D.instanceMatrix),G==="instanceColor"&&D.instanceColor&&(be=D.instanceColor)),Se===void 0||Se.attribute!==be||be&&Se.data!==be.data)return!0;F++}return r.attributesNum!==F||r.index!==U}function m(D,B,I,U){let V={},O=B.attributes,F=0,W=I.getAttributes();for(let G in W)if(W[G].location>=0){let Se=O[G];Se===void 0&&(G==="instanceMatrix"&&D.instanceMatrix&&(Se=D.instanceMatrix),G==="instanceColor"&&D.instanceColor&&(Se=D.instanceColor));let be={};be.attribute=Se,Se&&Se.data&&(be.data=Se.data),V[G]=be,F++}r.attributes=V,r.attributesNum=F,r.index=U}function b(){let D=r.newAttributes;for(let B=0,I=D.length;B<I;B++)D[B]=0}function g(D){y(D,0)}function y(D,B){let I=r.newAttributes,U=r.enabledAttributes,V=r.attributeDivisors;I[D]=1,U[D]===0&&(n.enableVertexAttribArray(D),U[D]=1),V[D]!==B&&(n.vertexAttribDivisor(D,B),V[D]=B)}function S(){let D=r.newAttributes,B=r.enabledAttributes;for(let I=0,U=B.length;I<U;I++)B[I]!==D[I]&&(n.disableVertexAttribArray(I),B[I]=0)}function L(D,B,I,U,V,O,F){F===!0?n.vertexAttribIPointer(D,B,I,V,O):n.vertexAttribPointer(D,B,I,U,V,O)}function E(D,B,I,U){b();let V=U.attributes,O=I.getAttributes(),F=B.defaultAttributeValues;for(let W in O){let G=O[W];if(G.location>=0){let Z=V[W];if(Z===void 0&&(W==="instanceMatrix"&&D.instanceMatrix&&(Z=D.instanceMatrix),W==="instanceColor"&&D.instanceColor&&(Z=D.instanceColor)),Z!==void 0){let Se=Z.normalized,be=Z.itemSize,qe=e.get(Z);if(qe===void 0)continue;let he=qe.buffer,oe=qe.type,Ae=qe.bytesPerElement,Te=oe===n.INT||oe===n.UNSIGNED_INT||Z.gpuType===nl;if(Z.isInterleavedBufferAttribute){let Ce=Z.data,Ve=Ce.isInterleavedBuffer===!0?Ce.stride:Ce.itemSize,te=Z.offset;if(Ce.isInstancedInterleavedBuffer||Ce.isInstancedBufferAttribute){for(let ae=0;ae<G.locationSize;ae++)y(G.location+ae,Ce.meshPerAttribute);D.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=Ce.meshPerAttribute*Ce.count)}else for(let ae=0;ae<G.locationSize;ae++)g(G.location+ae);n.bindBuffer(n.ARRAY_BUFFER,he);for(let ae=0;ae<G.locationSize;ae++)L(G.location+ae,be/G.locationSize,oe,Se,Ve*Ae,(te+be/G.locationSize*ae)*Ae,Te)}else{if(Z.isInstancedBufferAttribute){for(let Ce=0;Ce<G.locationSize;Ce++)y(G.location+Ce,Z.meshPerAttribute);D.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let Ce=0;Ce<G.locationSize;Ce++)g(G.location+Ce);n.bindBuffer(n.ARRAY_BUFFER,he);for(let Ce=0;Ce<G.locationSize;Ce++)L(G.location+Ce,be/G.locationSize,oe,Se,be*Ae,be/G.locationSize*Ce*Ae,Te)}}else if(F!==void 0){let Se=F[W];if(Se!==void 0)switch(Se.length){case 2:n.vertexAttrib2fv(G.location,Se);break;case 3:n.vertexAttrib3fv(G.location,Se);break;case 4:n.vertexAttrib4fv(G.location,Se);break;default:n.vertexAttrib1fv(G.location,Se)}}}}S()}function C(){M();for(let D in i){let B=i[D];for(let I in B){let U=B[I];for(let V in U){let O=U[V];for(let F in O)u(O[F].object),delete O[F];delete U[V]}}delete i[D]}}function R(D){if(i[D.id]===void 0)return;let B=i[D.id];for(let I in B){let U=B[I];for(let V in U){let O=U[V];for(let F in O)u(O[F].object),delete O[F];delete U[V]}}delete i[D.id]}function f(D){for(let B in i){let I=i[B];for(let U in I){let V=I[U];if(V[D.id]===void 0)continue;let O=V[D.id];for(let F in O)u(O[F].object),delete O[F];delete V[D.id]}}}function _(D){for(let B in i){let I=i[B],U=D.isInstancedMesh===!0?D.id:0,V=I[U];if(V!==void 0){for(let O in V){let F=V[O];for(let W in F)u(F[W].object),delete F[W];delete V[O]}delete I[U],Object.keys(I).length===0&&delete i[B]}}}function M(){A(),o=!0,r!==s&&(r=s,l(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:M,resetDefaultState:A,dispose:C,releaseStatesOfGeometry:R,releaseStatesOfObject:_,releaseStatesOfProgram:f,initAttributes:b,enableAttribute:g,disableUnusedAttributes:S}}function YS(n,e,t){let i;function s(c){i=c}function r(c,l){n.drawArrays(i,c,l),t.update(l,i,1)}function o(c,l,u){u!==0&&(n.drawArraysInstanced(i,c,l,u),t.update(l,i,u))}function a(c,l,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,l,0,u);let h=0;for(let p=0;p<u;p++)h+=l[p];t.update(h,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function $S(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let f=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(f.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(f){return!(f!==ui&&i.convert(f)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(f){let _=f===li&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(f!==Pn&&f!==zn&&!_&&i.convert(f)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function c(f){if(f==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";f="mediump"}return f==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",u=c(l);u!==l&&(wt("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&wt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&wt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),y=n.getParameter(n.MAX_VERTEX_ATTRIBS),S=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),L=n.getParameter(n.MAX_VARYING_VECTORS),E=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),C=n.getParameter(n.MAX_SAMPLES),R=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:b,maxCubemapSize:g,maxAttributes:y,maxVertexUniforms:S,maxVaryings:L,maxFragmentUniforms:E,maxSamples:C,samples:R}}function JS(n){let e=this,t=null,i=0,s=!1,r=!1,o=new Un,a=new At,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let p=d.length!==0||h||i!==0||s;return s=h,i=d.length,p},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){t=u(d,h,0)},this.setState=function(d,h,p){let m=d.clippingPlanes,b=d.clipIntersection,g=d.clipShadows,y=n.get(d);if(!s||m===null||m.length===0||r&&!g)r?u(null):l();else{let S=r?0:i,L=S*4,E=y.clippingState||null;c.value=E,E=u(m,h,L,p);for(let C=0;C!==L;++C)E[C]=t[C];y.clippingState=E,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=S}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(d,h,p,m){let b=d!==null?d.length:0,g=null;if(b!==0){if(g=c.value,m!==!0||g===null){let y=p+b*4,S=h.matrixWorldInverse;a.getNormalMatrix(S),(g===null||g.length<y)&&(g=new Float32Array(y));for(let L=0,E=p;L!==b;++L,E+=4)o.copy(d[L]).applyMatrix4(S,a),o.normal.toArray(g,E),g[E+3]=o.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=b,e.numIntersection=0,g}}var Am=256,KS=3,ZS=20,Xm=256,qm=16,jS=3,QS=new fe,eM=new Ct,ql=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Wl(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=QS}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let d=c.autoClear,h=c.autoClearColor,p=c.autoClearDepth,m=c.autoClearStencil,b=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,b===null&&(e.background=c.getClearColor(eM));let g=new Lr(i,s,u);return g.position.copy(a),g.update(c,e),c.autoClear=d,c.autoClearColor=h,c.autoClearDepth=p,c.autoClearStencil=m,e.background=b,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Am,zl(e))}_fromTexture(e,t){e.mapping===$i||e.mapping===vs?this._setSize(e.image.length===0?Am:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=Xl(e,!1,!1),i=Math.log2(e)-KS;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Xl(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=tM(),this._integrationMaterial=nM());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/qm);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-jS)r.roughness.value=a,this._cubeMapGenerator.render(e,o,this._integrationMaterial);else{let c=a>0?Math.log2(t)+.5*Math.log2(6/(Xm*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._cubeMapGenerator.render(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=iM());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}};function tM(){return Or("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Xm}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function nM(){return Or("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:qm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function iM(){return Or("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${ZS}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function sM(n){let e=new WeakMap,t=new WeakMap,i=null;function s(h,p=!1){return h==null?null:p?o(h):r(h)}function r(h){if(h&&h.isTexture){let p=h.mapping;if(p===na||p===ia)if(e.has(h)){let m=e.get(h).texture;return a(m,h.mapping)}else{let m=h.image;if(m&&m.height>0){let b=new fa(m.height);return b.fromEquirectangularTexture(n,h),e.set(h,b),h.addEventListener("dispose",l),a(b.texture,h.mapping)}else return null}}return h}function o(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let p=h.mapping,m=p===na||p===ia,b=p===$i||p===vs;if(m||b){let g=t.get(h),y=g!==void 0?g.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==y)return i===null&&(i=new ql(n)),g=m?i.fromEquirectangular(h,g):i.fromCubemap(h,g),g.texture.pmremVersion=h.pmremVersion,t.set(h,g),g.texture;if(g!==void 0)return g.texture;{let S=h.image;return m&&S&&S.height>0||b&&S&&c(S)?(i===null&&(i=new ql(n)),g=m?i.fromEquirectangular(h):i.fromCubemap(h),g.texture.pmremVersion=h.pmremVersion,t.set(h,g),h.addEventListener("dispose",u),g.texture):null}}}return h}function a(h,p){return p===na?h.mapping=$i:p===ia&&(h.mapping=vs),h}function c(h){let p=0,m=6;for(let b=0;b<m;b++)h[b]!==void 0&&p++;return p===m}function l(h){let p=h.target;p.removeEventListener("dispose",l);let m=e.get(p);m!==void 0&&(e.delete(p),m.dispose())}function u(h){let p=h.target;p.removeEventListener("dispose",u);let m=t.get(p);m!==void 0&&(t.delete(p),m.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function rM(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Si("WebGLRenderer: "+i+" extension not supported."),s}}}function oM(n,e,t,i){let s={},r=new WeakMap,o=new FinalizationRegistry(m=>delete s[m]);function a(m){c(m.target)}function c(m){m.index!==null&&e.remove(m.index);for(let g in m.attributes)e.remove(m.attributes[g]);m.removeEventListener("dispose",a),delete s[m.id],o.unregister(m);let b=r.get(m);b&&(e.remove(b),r.delete(m)),i.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,t.memory.geometries--}function l(m,b){return s[b.id]!==void 0||(b.addEventListener("dispose",a),s[b.id]=new WeakRef(b),o.register(b,b.id,b),t.memory.geometries++),b}function u(m){let b=m.attributes;for(let g in b)e.update(b[g],n.ARRAY_BUFFER)}function d(m){let b=m.index,g=m.attributes.position,y=0;if(g===void 0)return;let S=b!==null?b.count:g.count-1,L=g.count>=65535?Uo:No,E=new L(Math.ceil(S/3)*6,1),C=E.array;if(b!==null){let f=b.array;y=b.version;for(let _=0,M=0;_<S;_+=3){let A=f[_+0],D=f[_+1],B=f[_+2];C[M++]=A,C[M++]=D,C[M++]=D,C[M++]=B,C[M++]=B,C[M++]=A}}else{y=g.version;for(let f=0,_=0;f<S;f+=3){let M=f+0,A=f+1,D=f+2;C[_++]=M,C[_++]=A,C[_++]=A,C[_++]=D,C[_++]=D,C[_++]=M}}E.version=y;let R=r.get(m);R&&e.remove(R),r.set(m,E)}function h(m){let b=r.get(m);if(b){let g=m.index;g!==null&&b.version<g.version&&d(m)}else d(m);return r.get(m)}function p(){for(let m in s){let b=s[m].deref();b!==void 0&&c(b)}}return{get:l,update:u,getWireframeAttribute:h,dispose:p}}function aM(n,e,t){let i;function s(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function c(d,h){n.drawElements(i,h,r,d*o),t.update(h,i,1)}function l(d,h,p){p!==0&&(n.drawElementsInstanced(i,h,r,d*o,p),t.update(h,i,p))}function u(d,h,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,h,0,r,d,0,p);let b=0;for(let g=0;g<p;g++)b+=h[g];t.update(b,i,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function cM(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:xt("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function lM(n,e,t){let i=new WeakMap,s=new qt;function r(o,a,c){let l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=u!==void 0?u.length:0,h=i.get(a);if(h===void 0||h.count!==d){let M=function(){f.dispose(),i.delete(a),a.removeEventListener("dispose",M)};h!==void 0&&h.texture.dispose();let p=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,b=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],y=a.morphAttributes.normal||[],S=a.morphAttributes.color||[],L=0;p===!0&&(L=1),m===!0&&(L=2),b===!0&&(L=3);let E=a.attributes.position.count*L,C=1;E>e.maxTextureSize&&(C=Math.ceil(E/e.maxTextureSize),E=e.maxTextureSize);let R=new Float32Array(E*C*4*d),f=new Io(R,E,C,d);f.type=zn,f.needsUpdate=!0;let _=L*4;for(let A=0;A<d;A++){let D=g[A],B=y[A],I=S[A],U=E*C*4*A;for(let V=0;V<D.count;V++){let O=V*_;p===!0&&(s.fromBufferAttribute(D,V),R[U+O+0]=s.x,R[U+O+1]=s.y,R[U+O+2]=s.z,R[U+O+3]=0),m===!0&&(s.fromBufferAttribute(B,V),R[U+O+4]=s.x,R[U+O+5]=s.y,R[U+O+6]=s.z,R[U+O+7]=0),b===!0&&(s.fromBufferAttribute(I,V),R[U+O+8]=s.x,R[U+O+9]=s.y,R[U+O+10]=s.z,R[U+O+11]=I.itemSize===4?s.w:1)}}h={count:d,texture:f,size:new vt(E,C)},i.set(a,h),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let p=0;for(let b=0;b<l.length;b++)p+=l[b];let m=a.morphTargetsRelative?1:1-p;c.getUniforms().setValue(n,"morphTargetBaseInfluence",m),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",h.texture,t),c.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:r}}function uM(n,e,t,i,s){let r=new WeakMap;function o(l){let u=s.render.frame,d=l.geometry,h=e.get(l,d);if(r.get(h)!==u&&(e.update(h),r.set(h,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){let p=l.skeleton;r.get(p)!==u&&(p.update(),r.set(p,u))}return h}function a(){r=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),i.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:o,dispose:a}}var hM={[Dh]:"LINEAR_TONE_MAPPING",[Nh]:"REINHARD_TONE_MAPPING",[Uh]:"CINEON_TONE_MAPPING",[Fh]:"ACES_FILMIC_TONE_MAPPING",[Bh]:"AGX_TONE_MAPPING",[kh]:"NEUTRAL_TONE_MAPPING",[Oh]:"CUSTOM_TONE_MAPPING"};function fM(n,e,t,i,s,r){let o=new Fn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,u=new On;u.setAttribute("position",new Zt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Zt([0,2,0,0,2,0],2));let d=new Bc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new Tn(u,d),p=new jo(-1,1,1,-1,0,1),m=null,b=null,g=!1,y,S=null,L=[],E=!1,C=performance.now();this.setSize=function(R,f){o.setSize(R,f),a!==null&&a.setSize(R,f),c!==null&&c.setSize(R,f);for(let _=0;_<L.length;_++){let M=L[_];M.setSize&&M.setSize(R,f)}},this.setEffects=function(R){L=R,E=L.length>0&&L[0].isRenderPass===!0;let f=o.width,_=o.height;L.length>0&&a===null&&(a=new Fn(f,_,{type:li,depthBuffer:!1,stencilBuffer:!1}),c=new Fn(f,_,{type:li,depthBuffer:!1,stencilBuffer:!1}));let M=s===!0&&L.some(A=>A.needsDepthTexture===!0);M!==(o.depthTexture!==null)&&(M===!0&&l===null&&(l=new qi(f,_),r===!0&&(l.format=Pi,l.type=Bs)),o.dispose(),o.depthTexture=M?l:null,o.resolveDepthBuffer=M,o.storeMultisampledDepthBuffer=M);for(let A=0;A<L.length;A++){let D=L[A];D.setSize&&D.setSize(f,_),M&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(l)}},this.begin=function(R,f){if(g||R.toneMapping===Ci&&L.length===0)return!1;if(S=f,f!==null){let _=f.width,M=f.height;(o.width!==_||o.height!==M)&&this.setSize(_,M)}return E===!1&&R.setRenderTarget(o),y=R.toneMapping,R.toneMapping=Ci,!0},this.hasRenderPass=function(){return E},this.end=function(R){R.toneMapping=y,g=!0;let f=performance.now(),_=(f-C)/1e3;C=f;let M=o,A=a;for(let D=0;D<L.length;D++){let B=L[D];B.enabled!==!1&&(B.render(R,A,M,_),B.needsSwap!==!1&&(M=A,A=A===a?c:a))}if(m!==R.outputColorSpace||b!==R.toneMapping){m=R.outputColorSpace,b=R.toneMapping,d.defines={},Nt.getTransfer(m)===Vt&&(d.defines.SRGB_TRANSFER="");let D=hM[b];D&&(d.defines[D]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=M.texture,R.setRenderTarget(S),R.render(h,p),S=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var Ym=new wn,$m=new qi(1,1),Jm=new Go(1),Km=new Io,Zm=new Nc,jm=new Vo,Tm=[],Em=[],Rm=new Float32Array(16),Cm=new Float32Array(9),Pm=new Float32Array(4);function Br(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=Tm[s];if(r===void 0&&(r=new Float32Array(s),Tm[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function on(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function an(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function $l(n,e){let t=Em[e];t===void 0&&(t=new Int32Array(e),Em[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function dM(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function pM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(on(t,e))return;n.uniform2fv(this.addr,e),an(t,e)}}function mM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(on(t,e))return;n.uniform3fv(this.addr,e),an(t,e)}}function gM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(on(t,e))return;n.uniform4fv(this.addr,e),an(t,e)}}function yM(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(on(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),an(t,e)}else{if(on(t,i))return;Pm.set(i),n.uniformMatrix2fv(this.addr,!1,Pm),an(t,i)}}function _M(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(on(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),an(t,e)}else{if(on(t,i))return;Cm.set(i),n.uniformMatrix3fv(this.addr,!1,Cm),an(t,i)}}function vM(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(on(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),an(t,e)}else{if(on(t,i))return;Rm.set(i),n.uniformMatrix4fv(this.addr,!1,Rm),an(t,i)}}function xM(n,e){let t=this.cache;e=Number(e),t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function SM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(on(t,e))return;n.uniform2iv(this.addr,e),an(t,e)}}function MM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(on(t,e))return;n.uniform3iv(this.addr,e),an(t,e)}}function bM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(on(t,e))return;n.uniform4iv(this.addr,e),an(t,e)}}function wM(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function AM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(on(t,e))return;n.uniform2uiv(this.addr,e),an(t,e)}}function TM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(on(t,e))return;n.uniform3uiv(this.addr,e),an(t,e)}}function EM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(on(t,e))return;n.uniform4uiv(this.addr,e),an(t,e)}}function Jl(n){return n.version===0&&(n.compareFunction=Kh,n.needsUpdate=!0),n}function RM(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Jl($m):r=Ym,t.setTexture2D(e||r,s)}function CM(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Zm,s)}function PM(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Jl(Jm):r=jm,t.setTextureCube(e||r,s)}function IM(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Km,s)}function LM(n){switch(n){case 5126:return dM;case 35664:return pM;case 35665:return mM;case 35666:return gM;case 35674:return yM;case 35675:return _M;case 35676:return vM;case 5124:case 35670:return xM;case 35667:case 35671:return SM;case 35668:case 35672:return MM;case 35669:case 35673:return bM;case 5125:return wM;case 36294:return AM;case 36295:return TM;case 36296:return EM;case 35678:case 36198:case 36298:case 36306:case 35682:return RM;case 35679:case 36299:case 36307:return CM;case 35680:case 36300:case 36308:case 36293:return PM;case 36289:case 36303:case 36311:case 36292:return IM}}function DM(n,e){n.uniform1fv(this.addr,e)}function NM(n,e){let t=Br(e,this.size,2);n.uniform2fv(this.addr,t)}function UM(n,e){let t=Br(e,this.size,3);n.uniform3fv(this.addr,t)}function FM(n,e){let t=Br(e,this.size,4);n.uniform4fv(this.addr,t)}function OM(n,e){let t=Br(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function BM(n,e){let t=Br(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function kM(n,e){let t=Br(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function zM(n,e){n.uniform1iv(this.addr,e)}function VM(n,e){n.uniform2iv(this.addr,e)}function GM(n,e){n.uniform3iv(this.addr,e)}function HM(n,e){n.uniform4iv(this.addr,e)}function WM(n,e){n.uniform1uiv(this.addr,e)}function XM(n,e){n.uniform2uiv(this.addr,e)}function qM(n,e){n.uniform3uiv(this.addr,e)}function YM(n,e){n.uniform4uiv(this.addr,e)}function $M(n,e,t){let i=this.cache,s=e.length,r=$l(t,s);on(i,r)||(n.uniform1iv(this.addr,r),an(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=Jl($m):o=Ym;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function JM(n,e,t){let i=this.cache,s=e.length,r=$l(t,s);on(i,r)||(n.uniform1iv(this.addr,r),an(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Zm,r[o])}function KM(n,e,t){let i=this.cache,s=e.length,r=$l(t,s);on(i,r)||(n.uniform1iv(this.addr,r),an(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=Jl(Jm):o=jm;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function ZM(n,e,t){let i=this.cache,s=e.length,r=$l(t,s);on(i,r)||(n.uniform1iv(this.addr,r),an(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Km,r[o])}function jM(n){switch(n){case 5126:return DM;case 35664:return NM;case 35665:return UM;case 35666:return FM;case 35674:return OM;case 35675:return BM;case 35676:return kM;case 5124:case 35670:return zM;case 35667:case 35671:return VM;case 35668:case 35672:return GM;case 35669:case 35673:return HM;case 5125:return WM;case 36294:return XM;case 36295:return qM;case 36296:return YM;case 35678:case 36198:case 36298:case 36306:case 35682:return $M;case 35679:case 36299:case 36307:return JM;case 35680:case 36300:case 36308:case 36293:return KM;case 36289:case 36303:case 36311:case 36292:return ZM}}var ff=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=LM(t.type)}},df=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=jM(t.type)}},pf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},lf=/(\w+)(\])?(\[|\.)?/g;function Im(n,e){n.seq.push(e),n.map[e.id]=e}function QM(n,e,t){let i=n.name,s=i.length;for(lf.lastIndex=0;;){let r=lf.exec(i),o=lf.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Im(t,l===void 0?new ff(a,n,e):new df(a,n,e));break}else{let d=t.map[a];d===void 0&&(d=new pf(a),Im(t,d)),t=d}}}var Fr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),c=e.getUniformLocation(t,a.name);QM(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};function Lm(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var eb=37297,tb=0;function nb(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}var Dm=new At;function ib(n){Nt._getMatrix(Dm,Nt.workingColorSpace,n);let e=`mat3( ${Dm.elements.map(t=>t.toFixed(4))} )`;switch(Nt.getTransfer(n)){case Ro:return[e,"LinearTransferOETF"];case Vt:return[e,"sRGBTransferOETF"];default:return wt("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Nm(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+nb(n.getShaderSource(e),a)}else return r}function sb(n,e){let t=ib(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var rb={[Dh]:"Linear",[Nh]:"Reinhard",[Uh]:"Cineon",[Fh]:"ACESFilmic",[Bh]:"AgX",[kh]:"Neutral",[Oh]:"Custom"};function ob(n,e){let t=rb[e];return t===void 0?(wt("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Hl=new fe;function ab(){Nt.getLuminanceCoefficients(Hl);let n=Hl.x.toFixed(4),e=Hl.y.toFixed(4),t=Hl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function cb(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ha).join(`
`)}function lb(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function ub(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function ha(n){return n!==""}function Um(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Fm(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var hb=/^[ \t]*#include +<([\w\d./]+)>/gm;function mf(n){return n.replace(hb,fb)}function fb(n,e){let t=Pt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return mf(t)}var db=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Om(n){return n.replace(db,pb)}function pb(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Bm(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var mb={[ta]:"SHADOWMAP_TYPE_PCF",[Dr]:"SHADOWMAP_TYPE_VSM"};function gb(n){return mb[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var yb={[vs]:"ENVMAP_MODE_REFRACTION"};function _b(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":yb[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var vb={[el]:"ENVMAP_BLENDING_MULTIPLY",[em]:"ENVMAP_BLENDING_MIX",[tm]:"ENVMAP_BLENDING_ADD"};function xb(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":vb[n.combine]||"ENVMAP_BLENDING_NONE"}function Sb(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=gb(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=_b(t),d=xb(t),h=cb(t),p=lb(r),m=s.createProgram(),b,g,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(b=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ha).join(`
`),b.length>0&&(b+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ha).join(`
`),g.length>0&&(g+=`
`)):(b=[Bm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ha).join(`
`),g=[Bm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ci?"#define TONE_MAPPING":"",t.toneMapping!==Ci?Pt.tonemapping_pars_fragment:"",t.toneMapping!==Ci?ob("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Pt.colorspace_pars_fragment,sb("linearToOutputTexel",t.outputColorSpace),ab(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ha).join(`
`)),o=mf(o),o=Um(o,t),o=Fm(o,t),a=mf(a),a=Um(a,t),a=Fm(a,t),o=Om(o),a=Om(a),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,b=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+b,g=["#define varying in",t.glslVersion===jh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===jh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let S=y+b+o,L=y+g+a,E=Lm(s,s.VERTEX_SHADER,S),C=Lm(s,s.FRAGMENT_SHADER,L);s.attachShader(m,E),s.attachShader(m,C),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function R(A){if(n.debug.checkShaderErrors){let D=s.getProgramInfoLog(m)||"",B=s.getShaderInfoLog(E)||"",I=s.getShaderInfoLog(C)||"",U=D.trim(),V=B.trim(),O=I.trim(),F=!0,W=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(F=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,E,C);else{let G=Nm(s,E,"vertex"),Z=Nm(s,C,"fragment");xt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+U+`
`+G+`
`+Z)}else U!==""?wt("WebGLProgram: Program Info Log:",U):(V===""||O==="")&&(W=!1);W&&(A.diagnostics={runnable:F,programLog:U,vertexShader:{log:V,prefix:b},fragmentShader:{log:O,prefix:g}})}s.deleteShader(E),s.deleteShader(C),f=new Fr(s,m),_=ub(s,m)}let f;this.getUniforms=function(){return f===void 0&&R(this),f};let _;this.getAttributes=function(){return _===void 0&&R(this),_};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(m,eb)),M},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=tb++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=E,this.fragmentShader=C,this}var Mb=0,gf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new yf(e),t.set(e,i)),i}},yf=class{constructor(e){this.id=Mb++,this.code=e,this.usedTimes=0}};function bb(n){return n===xs||n===ca||n===la}function wb(n,e,t,i,s,r){let o=new Ar,a=new gf,c=new Set,l=[],u=new Map,d=i.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(f){return c.add(f),f===0?"uv":`uv${f}`}function m(f,_,M,A,D,B){let I=A.fog,U=D.geometry,V=f.isMeshStandardMaterial||f.isMeshLambertMaterial||f.isMeshPhongMaterial?A.environment:null,O=f.isMeshStandardMaterial||f.isMeshLambertMaterial&&!f.envMap||f.isMeshPhongMaterial&&!f.envMap,F=e.get(f.envMap||V,O),W=h[f.type],G=i.precision;f.precision!==null&&(G=i.getMaxPrecision(f.precision),G!==f.precision&&wt("WebGLProgram.getParameters:",f.precision,"not supported, using",G,"instead."));let Z=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,Se=Z!==void 0?Z.length:0,be=0;U.morphAttributes.position!==void 0&&(be=1),U.morphAttributes.normal!==void 0&&(be=2),U.morphAttributes.color!==void 0&&(be=3);let qe,he,oe,Ae;if(W){let j=Li[W];qe=j.vertexShader,he=j.fragmentShader}else{qe=f.vertexShader,he=f.fragmentShader;let j=a.getVertexShaderStage(f),ge=a.getFragmentShaderStage(f);a.update(f,j,ge),oe=j.id,Ae=ge.id}let Te=n.getRenderTarget(),Ce=n.state.buffers.depth.getReversed(),Ve=D.isInstancedMesh===!0,te=D.isBatchedMesh===!0,ae=!!f.map,xe=!!f.matcap,re=!!F,ce=re&&F.isPMREMTexture===!0,ze=!!f.aoMap,Y=!!f.lightMap,ye=!!f.bumpMap&&f.wireframe===!1,ue=!!f.normalMap,Ee=!!f.displacementMap,ct=!!f.emissiveMap,Ne=!!f.metalnessMap,lt=!!f.roughnessMap,ut=f.anisotropy>0,q=f.clearcoat>0,Mt=f.diffuseRoughness>0,rt=f.dispersion>0,ot=f.retroreflectivity>0,ee=f.iridescence>0,N=f.sheen>0,J=f.transmission>0,pe=ut&&!!f.anisotropyMap,T=q&&!!f.clearcoatMap,x=q&&!!f.clearcoatNormalMap,H=q&&!!f.clearcoatRoughnessMap,ie=Mt&&!!f.diffuseRoughnessMap,se=ee&&!!f.iridescenceMap,we=ee&&!!f.iridescenceThicknessMap,De=N&&!!f.sheenColorMap,me=N&&!!f.sheenRoughnessMap,ve=!!f.specularMap,Pe=!!f.specularColorMap,Ge=!!f.specularIntensityMap,z=J&&!!f.transmissionMap,le=J&&!!f.thicknessMap,Me=!!f.gradientMap,Re=!!f.alphaMap,Ie=f.alphaTest>0,Fe=!!f.alphaHash,et=!!f.extensions,v=Ci;f.toneMapped&&(Te===null||Te.isXRRenderTarget===!0)&&(v=n.toneMapping);let $=ce?F.isCompressedCubeTexture?F.image[0].mipmaps:F.mipmaps:null,X={shaderID:W,shaderType:f.type,shaderName:f.name,vertexShader:qe,fragmentShader:he,defines:f.defines,customVertexShaderID:oe,customFragmentShaderID:Ae,isRawShaderMaterial:f.isRawShaderMaterial===!0,glslVersion:f.glslVersion,precision:G,batching:te,batchingColor:te&&D._colorsTexture!==null,instancing:Ve,instancingColor:Ve&&D.instanceColor!==null,instancingMorph:Ve&&D.morphTexture!==null,outputColorSpace:Te===null?n.outputColorSpace:Te.isXRRenderTarget===!0?Te.texture.colorSpace:Nt.workingColorSpace,alphaToCoverage:!!f.alphaToCoverage,map:ae,matcap:xe,envMap:re,envMapMode:re&&F.mapping,envMapPMREM:ce,envMapMaxLod:ce?$.length-1:null,envMapSize:ce?$[0].width:null,aoMap:ze,lightMap:Y,bumpMap:ye,normalMap:ue,displacementMap:Ee,emissiveMap:ct,normalMapObjectSpace:ue&&f.normalMapType===sm,normalMapTangentSpace:ue&&f.normalMapType===kl,packedNormalMap:ue&&f.normalMapType===kl&&bb(f.normalMap.format),metalnessMap:Ne,roughnessMap:lt,anisotropy:ut,anisotropyMap:pe,clearcoat:q,clearcoatMap:T,clearcoatNormalMap:x,clearcoatRoughnessMap:H,diffuseRoughness:Mt,diffuseRoughnessMap:ie,dispersion:rt,retroreflection:ot,iridescence:ee,iridescenceMap:se,iridescenceThicknessMap:we,sheen:N,sheenColorMap:De,sheenRoughnessMap:me,specularMap:ve,specularColorMap:Pe,specularIntensityMap:Ge,transmission:J,transmissionMap:z,thicknessMap:le,gradientMap:Me,opaque:f.transparent===!1&&f.blending===Nr&&f.alphaToCoverage===!1,alphaMap:Re,alphaTest:Ie,alphaHash:Fe,combine:f.combine,mapUv:ae&&p(f.map.channel),aoMapUv:ze&&p(f.aoMap.channel),lightMapUv:Y&&p(f.lightMap.channel),bumpMapUv:ye&&p(f.bumpMap.channel),normalMapUv:ue&&p(f.normalMap.channel),displacementMapUv:Ee&&p(f.displacementMap.channel),emissiveMapUv:ct&&p(f.emissiveMap.channel),metalnessMapUv:Ne&&p(f.metalnessMap.channel),roughnessMapUv:lt&&p(f.roughnessMap.channel),anisotropyMapUv:pe&&p(f.anisotropyMap.channel),clearcoatMapUv:T&&p(f.clearcoatMap.channel),clearcoatNormalMapUv:x&&p(f.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:H&&p(f.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ie&&p(f.diffuseRoughnessMap.channel),iridescenceMapUv:se&&p(f.iridescenceMap.channel),iridescenceThicknessMapUv:we&&p(f.iridescenceThicknessMap.channel),sheenColorMapUv:De&&p(f.sheenColorMap.channel),sheenRoughnessMapUv:me&&p(f.sheenRoughnessMap.channel),specularMapUv:ve&&p(f.specularMap.channel),specularColorMapUv:Pe&&p(f.specularColorMap.channel),specularIntensityMapUv:Ge&&p(f.specularIntensityMap.channel),transmissionMapUv:z&&p(f.transmissionMap.channel),thicknessMapUv:le&&p(f.thicknessMap.channel),alphaMapUv:Re&&p(f.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(ue||ut),vertexNormals:!!U.attributes.normal,vertexColors:f.vertexColors,vertexAlphas:f.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!U.attributes.uv&&(ae||Re),fog:!!I,useFog:f.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:f.wireframe===!1&&(f.flatShading===!0||U.attributes.normal===void 0&&ue===!1&&(f.isMeshLambertMaterial||f.isMeshPhongMaterial||f.isMeshStandardMaterial||f.isMeshPhysicalMaterial)),sizeAttenuation:f.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:Ce,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:Se,morphTextureStride:be,numSunLights:_.sun.length,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numSunLightShadows:_.sunShadowMap.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(j=>j.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:f.dithering,shadowMapEnabled:n.shadowMap.enabled&&M.length>0,shadowMapType:n.shadowMap.type,toneMapping:v,decodeVideoTexture:ae&&f.map.isVideoTexture===!0&&Nt.getTransfer(f.map.colorSpace)===Vt,decodeVideoTextureEmissive:ct&&f.emissiveMap.isVideoTexture===!0&&Nt.getTransfer(f.emissiveMap.colorSpace)===Vt,premultipliedAlpha:f.premultipliedAlpha,doubleSided:f.side===Ri,flipSided:f.side===En,useDepthPacking:f.depthPacking>=0,depthPacking:f.depthPacking||0,index0AttributeName:f.index0AttributeName,extensionClipCullDistance:et&&f.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(et&&f.extensions.multiDraw===!0||te)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:f.customProgramCacheKey()};return X.vertexUv1s=c.has(1),X.vertexUv2s=c.has(2),X.vertexUv3s=c.has(3),c.clear(),X}function b(f){let _=[];if(f.shaderID?_.push(f.shaderID):(_.push(f.customVertexShaderID),_.push(f.customFragmentShaderID)),f.defines!==void 0)for(let M in f.defines)_.push(M),_.push(f.defines[M]);return f.isRawShaderMaterial===!1&&(g(_,f),y(_,f)),_.push(f.customProgramCacheKey),_.join()}function g(f,_){f.push(_.precision),f.push(_.outputColorSpace),f.push(_.envMapMode),f.push(_.envMapPMREM),f.push(_.envMapMaxLod),f.push(_.envMapSize),f.push(_.mapUv),f.push(_.alphaMapUv),f.push(_.lightMapUv),f.push(_.aoMapUv),f.push(_.bumpMapUv),f.push(_.normalMapUv),f.push(_.displacementMapUv),f.push(_.emissiveMapUv),f.push(_.metalnessMapUv),f.push(_.roughnessMapUv),f.push(_.anisotropyMapUv),f.push(_.clearcoatMapUv),f.push(_.clearcoatNormalMapUv),f.push(_.clearcoatRoughnessMapUv),f.push(_.diffuseRoughnessMapUv),f.push(_.iridescenceMapUv),f.push(_.iridescenceThicknessMapUv),f.push(_.sheenColorMapUv),f.push(_.sheenRoughnessMapUv),f.push(_.specularMapUv),f.push(_.specularColorMapUv),f.push(_.specularIntensityMapUv),f.push(_.transmissionMapUv),f.push(_.thicknessMapUv),f.push(_.combine),f.push(_.fogExp2),f.push(_.sizeAttenuation),f.push(_.morphTargetsCount),f.push(_.numSunLights),f.push(_.numDirLights),f.push(_.numPointLights),f.push(_.numSpotLights),f.push(_.numSpotLightMaps),f.push(_.numHemiLights),f.push(_.numRectAreaLights),f.push(_.numSunLightShadows),f.push(_.numDirLightShadows),f.push(_.numPointLightShadows),f.push(_.numSpotLightShadows),f.push(_.numSpotLightShadowsWithMaps),f.push(_.numLightProbeGrids),f.push(_.shadowMapType),f.push(_.toneMapping),f.push(_.numClippingPlanes),f.push(_.numClipIntersection),f.push(_.depthPacking)}function y(f,_){o.disableAll(),_.instancing&&o.enable(0),_.instancingColor&&o.enable(1),_.instancingMorph&&o.enable(2),_.matcap&&o.enable(3),_.envMap&&o.enable(4),_.normalMapObjectSpace&&o.enable(5),_.normalMapTangentSpace&&o.enable(6),_.clearcoat&&o.enable(7),_.iridescence&&o.enable(8),_.alphaTest&&o.enable(9),_.vertexColors&&o.enable(10),_.vertexAlphas&&o.enable(11),_.vertexUv1s&&o.enable(12),_.vertexUv2s&&o.enable(13),_.vertexUv3s&&o.enable(14),_.vertexTangents&&o.enable(15),_.anisotropy&&o.enable(16),_.alphaHash&&o.enable(17),_.batching&&o.enable(18),_.dispersion&&o.enable(19),_.retroreflection&&o.enable(24),_.diffuseRoughness&&o.enable(25),_.batchingColor&&o.enable(20),_.gradientMap&&o.enable(21),_.packedNormalMap&&o.enable(22),_.vertexNormals&&o.enable(23),f.push(o.mask),o.disableAll(),_.fog&&o.enable(0),_.useFog&&o.enable(1),_.flatShading&&o.enable(2),_.logarithmicDepthBuffer&&o.enable(3),_.reversedDepthBuffer&&o.enable(4),_.skinning&&o.enable(5),_.morphTargets&&o.enable(6),_.morphNormals&&o.enable(7),_.morphColors&&o.enable(8),_.premultipliedAlpha&&o.enable(9),_.shadowMapEnabled&&o.enable(10),_.doubleSided&&o.enable(11),_.flipSided&&o.enable(12),_.useDepthPacking&&o.enable(13),_.dithering&&o.enable(14),_.transmission&&o.enable(15),_.sheen&&o.enable(16),_.opaque&&o.enable(17),_.pointsUvs&&o.enable(18),_.decodeVideoTexture&&o.enable(19),_.decodeVideoTextureEmissive&&o.enable(20),_.alphaToCoverage&&o.enable(21),_.numLightProbeGrids>0&&o.enable(22),_.hasPositionAttribute&&o.enable(23),f.push(o.mask)}function S(f){let _=h[f.type],M;if(_){let A=Li[_];M=vm.clone(A.uniforms)}else M=f.uniforms;return M}function L(f,_){let M=u.get(_);return M!==void 0?++M.usedTimes:(M=new Sb(n,_,f,s),l.push(M),u.set(_,M)),M}function E(f){if(--f.usedTimes===0){let _=l.indexOf(f);l[_]=l[l.length-1],l.pop(),u.delete(f.cacheKey),f.destroy()}}function C(f){a.remove(f)}function R(){a.dispose()}return{getParameters:m,getProgramCacheKey:b,getUniforms:S,acquireProgram:L,releaseProgram:E,releaseShaderCache:C,programs:l,dispose:R}}function Ab(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,c){n.get(o)[a]=c}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function Tb(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function km(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function zm(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(h){let p=0;return h.isInstancedMesh&&(p+=2),h.isSkinnedMesh&&(p+=1),p}function a(h,p,m,b,g,y){let S=n[e];return S===void 0?(S={id:h.id,object:h,geometry:p,material:m,materialVariant:o(h),groupOrder:b,renderOrder:h.renderOrder,z:g,group:y},n[e]=S):(S.id=h.id,S.object=h,S.geometry=p,S.material=m,S.materialVariant=o(h),S.groupOrder=b,S.renderOrder=h.renderOrder,S.z=g,S.group=y),e++,S}function c(h,p,m,b,g,y,S){S.reversedDepth===!0&&(g=-g);let L=a(h,p,m,b,g,y);m.transmission>0?i.push(L):m.transparent===!0?s.push(L):t.push(L)}function l(h,p,m,b,g,y){let S=a(h,p,m,b,g,y);m.transmission>0?i.unshift(S):m.transparent===!0?s.unshift(S):t.unshift(S)}function u(h,p){t.length>1&&t.sort(h||Tb),i.length>1&&i.sort(p||km),s.length>1&&s.sort(p||km)}function d(){for(let h=e,p=n.length;h<p;h++){let m=n[h];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:c,unshift:l,finish:d,sort:u}}function Eb(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new zm,n.set(i,[o])):s>=r.length?(o=new zm,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function Rb(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new fe,color:new Ct};break;case"SpotLight":t={position:new fe,direction:new fe,color:new Ct,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new fe,color:new Ct,distance:0,decay:0};break;case"HemisphereLight":t={direction:new fe,skyColor:new Ct,groundColor:new Ct};break;case"RectAreaLight":t={color:new Ct,position:new fe,halfWidth:new fe,halfHeight:new fe};break}return n[e.id]=t,t}}}function Cb(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var Pb=0;function Ib(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Lb(n){let e=new Rb,t=Cb(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new fe,r=new Bt,o=new Bt;function a(l){let u=0,d=0,h=0,p=0,m=0,b=0,g=0,y=0,S=0,L=0,E=0,C=0,R=0,f=0,_=0,M=0;l.sort(Ib);for(let D=0,B=l.length;D<B;D++){let I=l[D],U=I.color,V=I.intensity,O=I.distance,F=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===xs?F=I.shadow.map.texture:F=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=U.r*V,d+=U.g*V,h+=U.b*V;else if(I.isSunLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let G=I.shadow,Z=t.get(I);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize.copy(G.mapSize).multiply(G.getFrameExtents()),i.sunShadow[m]=Z,i.sunShadowMap[m]=F;let Se=G.getViewportCount();for(let be=0;be<Se;be++)i.sunShadowMatrix[b+be]=G.getMatrix(be),i.sunShadowCascade[b+be]=G._cascadeData[be];b+=Se,m++}i.sun[p]=W,p++}else if(I.isDirectionalLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let G=I.shadow,Z=t.get(I);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize=G.mapSize,i.directionalShadow[g]=Z,i.directionalShadowMap[g]=F,i.directionalShadowMatrix[g]=I.shadow.matrix,C++}i.directional[g]=W,g++}else if(I.isSpotLight){let W=e.get(I);W.position.setFromMatrixPosition(I.matrixWorld),W.color.copy(U).multiplyScalar(V),W.distance=O,W.coneCos=Math.cos(I.angle),W.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),W.decay=I.decay,i.spot[S]=W;let G=I.shadow;if(I.map&&(i.spotLightMap[_]=I.map,_++,G.updateMatrices(I),I.castShadow&&M++),i.spotLightMatrix[S]=G.matrix,I.castShadow){let Z=t.get(I);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize=G.mapSize,i.spotShadow[S]=Z,i.spotShadowMap[S]=F,f++}S++}else if(I.isRectAreaLight){let W=e.get(I);W.color.copy(U).multiplyScalar(V),W.halfWidth.set(I.width*.5,0,0),W.halfHeight.set(0,I.height*.5,0),i.rectArea[L]=W,L++}else if(I.isPointLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),W.distance=I.distance,W.decay=I.decay,I.castShadow){let G=I.shadow,Z=t.get(I);Z.shadowIntensity=G.intensity,Z.shadowBias=G.bias,Z.shadowNormalBias=G.normalBias,Z.shadowRadius=G.radius,Z.shadowMapSize=G.mapSize,Z.shadowCameraNear=G.camera.near,Z.shadowCameraFar=G.camera.far,i.pointShadow[y]=Z,i.pointShadowMap[y]=F,i.pointShadowMatrix[y]=I.shadow.matrix,R++}i.point[y]=W,y++}else if(I.isHemisphereLight){let W=e.get(I);W.skyColor.copy(I.color).multiplyScalar(V),W.groundColor.copy(I.groundColor).multiplyScalar(V),i.hemi[E]=W,E++}}L>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=tt.LTC_FLOAT_1,i.rectAreaLTC2=tt.LTC_FLOAT_2):(i.rectAreaLTC1=tt.LTC_HALF_1,i.rectAreaLTC2=tt.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=d,i.ambient[2]=h;let A=i.hash;(A.sunLength!==p||A.directionalLength!==g||A.pointLength!==y||A.spotLength!==S||A.rectAreaLength!==L||A.hemiLength!==E||A.numSunShadows!==m||A.numDirectionalShadows!==C||A.numPointShadows!==R||A.numSpotShadows!==f||A.numSpotMaps!==_)&&(i.sun.length=p,i.directional.length=g,i.spot.length=S,i.rectArea.length=L,i.point.length=y,i.hemi.length=E,i.sunShadow.length=m,i.sunShadowMap.length=m,i.sunShadowMatrix.length=b,i.sunShadowCascade.length=b,i.directionalShadow.length=C,i.directionalShadowMap.length=C,i.directionalShadowMatrix.length=C,i.pointShadow.length=R,i.pointShadowMap.length=R,i.pointShadowMatrix.length=R,i.spotShadow.length=f,i.spotShadowMap.length=f,i.spotLightMatrix.length=f+_-M,i.spotLightMap.length=_,i.numSpotLightShadowsWithMaps=M,A.sunLength=p,A.directionalLength=g,A.pointLength=y,A.spotLength=S,A.rectAreaLength=L,A.hemiLength=E,A.numSunShadows=m,A.numDirectionalShadows=C,A.numPointShadows=R,A.numSpotShadows=f,A.numSpotMaps=_,i.version=Pb++)}function c(l,u){let d=0,h=0,p=0,m=0,b=0,g=0,y=u.matrixWorldInverse;for(let S=0,L=l.length;S<L;S++){let E=l[S];if(E.isSunLight){let C=i.sun[d];C.direction.setFromMatrixPosition(E.matrixWorld),C.direction.transformDirection(y),d++}else if(E.isDirectionalLight){let C=i.directional[h];C.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),C.direction.sub(s),C.direction.transformDirection(y),h++}else if(E.isSpotLight){let C=i.spot[m];C.position.setFromMatrixPosition(E.matrixWorld),C.position.applyMatrix4(y),C.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),C.direction.sub(s),C.direction.transformDirection(y),m++}else if(E.isRectAreaLight){let C=i.rectArea[b];C.position.setFromMatrixPosition(E.matrixWorld),C.position.applyMatrix4(y),o.identity(),r.copy(E.matrixWorld),r.premultiply(y),o.extractRotation(r),C.halfWidth.set(E.width*.5,0,0),C.halfHeight.set(0,E.height*.5,0),C.halfWidth.applyMatrix4(o),C.halfHeight.applyMatrix4(o),b++}else if(E.isPointLight){let C=i.point[p];C.position.setFromMatrixPosition(E.matrixWorld),C.position.applyMatrix4(y),p++}else if(E.isHemisphereLight){let C=i.hemi[g];C.direction.setFromMatrixPosition(E.matrixWorld),C.direction.transformDirection(y),g++}}}return{setup:a,setupView:c,state:i}}function Vm(n){let e=new Lb(n),t=[],i=[],s=[];function r(d){u.camera=d,t.length=0,i.length=0,s.length=0}function o(d){d.isLightProbeGrid?s.push(d):t.push(d)}function a(d){i.push(d)}function c(){e.setup(t),s.sort((d,h)=>d.priority-h.priority||d.id-h.id)}function l(d){e.setupView(t,d)}let u={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function Db(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Vm(n),e.set(s,[a])):r>=o.length?(a=new Vm(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var Nb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ub=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Fb=[new fe(1,0,0),new fe(-1,0,0),new fe(0,1,0),new fe(0,-1,0),new fe(0,0,1),new fe(0,0,-1)],Ob=[new fe(0,-1,0),new fe(0,-1,0),new fe(0,0,1),new fe(0,0,-1),new fe(0,-1,0),new fe(0,-1,0)],Gm=new Bt,ua=new fe,uf=new fe;function Bb(n,e,t){let i=new ds,s=new vt,r=new vt,o=new qt,a=new kc,c=new zc,l={},u=t.maxTextureSize,d={[_s]:En,[En]:_s,[Ri]:Ri},h=new Ei({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new vt},radius:{value:4}},vertexShader:Nb,fragmentShader:Ub}),p=h.clone();p.defines.HORIZONTAL_PASS=1;let m=new On;m.setAttribute("position",new Jn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new Tn(m,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ta;let y=this.type;this.render=function(R,f,_){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||R.length===0)return;this.type===Up&&(wt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ta);let M=n.getRenderTarget(),A=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),B=n.state;B.setBlending(Us),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let I=y!==this.type;I&&f.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(V=>V.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,V=R.length;U<V;U++){let O=R[U],F=O.shadow;if(F===void 0){wt("WebGLShadowMap:",O,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let W=F.getFrameExtents();s.multiply(W),r.copy(F.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/W.x),s.x=r.x*W.x,F.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/W.y),s.y=r.y*W.y,F.mapSize.y=r.y));let G=n.state.buffers.depth.getReversed();if(F.camera._reversedDepth=G,F.map===null||I===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===Dr){if(O.isPointLight){wt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new Fn(s.x,s.y,{format:xs,type:li,minFilter:bn,magFilter:bn,generateMipmaps:!1}),F.map.texture.name=O.name+".shadowMap",F.map.depthTexture=new qi(s.x,s.y,zn),F.map.depthTexture.name=O.name+".shadowMapDepth",F.map.depthTexture.format=bi,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Qt,F.map.depthTexture.magFilter=Qt}else O.isPointLight?(F.map=new fa(s.x),F.map.depthTexture=new Go(s.x,ci)):(F.map=new Fn(s.x,s.y),F.map.depthTexture=new qi(s.x,s.y,ci)),F.map.depthTexture.name=O.name+".shadowMap",F.map.depthTexture.format=bi,this.type===ta?(F.map.depthTexture.compareFunction=G?Jh:$h,F.map.depthTexture.minFilter=bn,F.map.depthTexture.magFilter=bn):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Qt,F.map.depthTexture.magFilter=Qt);F.camera.updateProjectionMatrix()}F.map.isWebGLCubeRenderTarget!==!0&&(F.map.width!==s.x||F.map.height!==s.y)&&F.map.setSize(s.x,s.y);let Z=F.map.isWebGLCubeRenderTarget?6:F.getViewportCount();O.isPointLight!==!0&&F.updateMatrices(O,_);let Se=(F.camera.layers.mask&4294967294)!==0?F.camera.layers:_.layers;for(let be=0;be<Z;be++){let qe=F.getCamera(be);if(O.isPointLight){let he=F.camera,oe=F.matrix,Ae=O.distance||he.far;Ae!==he.far&&(he.far=Ae,he.updateProjectionMatrix()),ua.setFromMatrixPosition(O.matrixWorld),he.position.copy(ua),uf.copy(he.position),uf.add(Fb[be]),he.up.copy(Ob[be]),he.lookAt(uf),he.updateMatrixWorld(),oe.makeTranslation(-ua.x,-ua.y,-ua.z),Gm.multiplyMatrices(he.projectionMatrix,he.matrixWorldInverse),F._frustum.setFromProjectionMatrix(Gm,he.coordinateSystem,he.reversedDepth)}if(F.map.isWebGLCubeRenderTarget)n.setRenderTarget(F.map,be),n.clear();else{be===0&&(n.setRenderTarget(F.map),n.clear());let he=F.getViewport(be);o.set(r.x*he.x,r.y*he.y,r.x*he.z,r.y*he.w),B.viewport(o)}i=F.getFrustum(be),E(f,_,qe,O,Se,this.type)}F.isPointLightShadow!==!0&&this.type===Dr&&S(F,_),F.needsUpdate=!1}y=this.type,g.needsUpdate=!1,n.setRenderTarget(M,A,D)};function S(R,f){let _=e.update(b);h.defines.VSM_SAMPLES!==R.blurSamples&&(h.defines.VSM_SAMPLES=R.blurSamples,p.defines.VSM_SAMPLES=R.blurSamples,h.needsUpdate=!0,p.needsUpdate=!0),R.mapPass===null?R.mapPass=new Fn(s.x,s.y,{format:xs,type:li}):(R.mapPass.width!==R.map.width||R.mapPass.height!==R.map.height)&&R.mapPass.setSize(R.map.width,R.map.height),h.uniforms.shadow_pass.value=R.map.depthTexture,h.uniforms.resolution.value.set(R.map.width,R.map.height),h.uniforms.radius.value=R.radius,n.setRenderTarget(R.mapPass),n.clear(),n.renderBufferDirect(f,null,_,h,b,null),p.uniforms.shadow_pass.value=R.mapPass.texture,p.uniforms.resolution.value.set(R.map.width,R.map.height),p.uniforms.radius.value=R.radius,n.setRenderTarget(R.map),n.clear(),n.renderBufferDirect(f,null,_,p,b,null)}function L(R,f,_,M){let A=null,D=_.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(D!==void 0)A=D;else if(A=_.isPointLight===!0?c:a,n.localClippingEnabled&&f.clipShadows===!0&&Array.isArray(f.clippingPlanes)&&f.clippingPlanes.length!==0||f.displacementMap&&f.displacementScale!==0||f.alphaMap&&f.alphaTest>0||f.map&&f.alphaTest>0||f.alphaToCoverage===!0){let B=A.uuid,I=f.uuid,U=l[B];U===void 0&&(U={},l[B]=U);let V=U[I];V===void 0&&(V=A.clone(),U[I]=V,f.addEventListener("dispose",C)),A=V}if(A.visible=f.visible,A.wireframe=f.wireframe,M===Dr?A.side=f.shadowSide!==null?f.shadowSide:f.side:A.side=f.shadowSide!==null?f.shadowSide:d[f.side],A.alphaMap=f.alphaMap,A.alphaTest=f.alphaToCoverage===!0?.5:f.alphaTest,A.map=f.map,A.clipShadows=f.clipShadows,A.clippingPlanes=f.clippingPlanes,A.clipIntersection=f.clipIntersection,A.displacementMap=f.displacementMap,A.displacementScale=f.displacementScale,A.displacementBias=f.displacementBias,A.wireframeLinewidth=f.wireframeLinewidth,A.linewidth=f.linewidth,_.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let B=n.properties.get(A);B.light=_}return A}function E(R,f,_,M,A,D){if(R.visible===!1)return;if(R.layers.test(A)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&D===Dr)&&(!R.frustumCulled||R.intersectsFrustum(i))){R.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,R.matrixWorld);let U=e.update(R),V=R.material;if(Array.isArray(V)){let O=U.groups;for(let F=0,W=O.length;F<W;F++){let G=O[F],Z=V[G.materialIndex];if(Z&&Z.visible){let Se=L(R,Z,M,D);R.onBeforeShadow(n,R,f,_,U,Se,G),n.renderBufferDirect(_,null,U,Se,R,G),R.onAfterShadow(n,R,f,_,U,Se,G)}}}else if(V.visible){let O=L(R,V,M,D);R.onBeforeShadow(n,R,f,_,U,O,null),n.renderBufferDirect(_,null,U,O,R,null),R.onAfterShadow(n,R,f,_,U,O,null)}}let I=R.children;for(let U=0,V=I.length;U<V;U++)E(I[U],f,_,M,A,D)}function C(R){R.target.removeEventListener("dispose",C);for(let _ in l){let M=l[_],A=R.target.uuid;A in M&&(M[A].dispose(),delete M[A])}}}function kb(n,e){function t(){let z=!1,le=new qt,Me=null,Re=new qt(0,0,0,0);return{setMask:function(Ie){Me!==Ie&&!z&&(n.colorMask(Ie,Ie,Ie,Ie),Me=Ie)},setLocked:function(Ie){z=Ie},setClear:function(Ie,Fe,et,v,$){$===!0&&(Ie*=v,Fe*=v,et*=v),le.set(Ie,Fe,et,v),Re.equals(le)===!1&&(n.clearColor(Ie,Fe,et,v),Re.copy(le))},reset:function(){z=!1,Me=null,Re.set(-1,0,0,0)}}}function i(){let z=!1,le=!1,Me=null,Re=null,Ie=null;return{setReversed:function(Fe){if(le!==Fe){let et=e.get("EXT_clip_control");Fe?et.clipControlEXT(et.LOWER_LEFT_EXT,et.ZERO_TO_ONE_EXT):et.clipControlEXT(et.LOWER_LEFT_EXT,et.NEGATIVE_ONE_TO_ONE_EXT),le=Fe;let v=Ie;Ie=null,this.setClear(v)}},getReversed:function(){return le},setTest:function(Fe){Fe?Ce(n.DEPTH_TEST):Ve(n.DEPTH_TEST)},setMask:function(Fe){Me!==Fe&&!z&&(n.depthMask(Fe),Me=Fe)},setFunc:function(Fe){if(le&&(Fe=pm[Fe]),Re!==Fe){switch(Fe){case Mc:n.depthFunc(n.NEVER);break;case bc:n.depthFunc(n.ALWAYS);break;case wc:n.depthFunc(n.LESS);break;case xr:n.depthFunc(n.LEQUAL);break;case Ac:n.depthFunc(n.EQUAL);break;case Tc:n.depthFunc(n.GEQUAL);break;case Ec:n.depthFunc(n.GREATER);break;case Rc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Re=Fe}},setLocked:function(Fe){z=Fe},setClear:function(Fe){Ie!==Fe&&(Ie=Fe,le&&(Fe=1-Fe),n.clearDepth(Fe))},reset:function(){z=!1,Me=null,Re=null,Ie=null,le=!1}}}function s(){let z=!1,le=null,Me=null,Re=null,Ie=null,Fe=null,et=null,v=null,$=null;return{setTest:function(X){z||(X?Ce(n.STENCIL_TEST):Ve(n.STENCIL_TEST))},setMask:function(X){le!==X&&!z&&(n.stencilMask(X),le=X)},setFunc:function(X,j,ge){(Me!==X||Re!==j||Ie!==ge)&&(n.stencilFunc(X,j,ge),Me=X,Re=j,Ie=ge)},setOp:function(X,j,ge){(Fe!==X||et!==j||v!==ge)&&(n.stencilOp(X,j,ge),Fe=X,et=j,v=ge)},setLocked:function(X){z=X},setClear:function(X){$!==X&&(n.clearStencil(X),$=X)},reset:function(){z=!1,le=null,Me=null,Re=null,Ie=null,Fe=null,et=null,v=null,$=null}}}let r=new t,o=new i,a=new s,c={},l=new WeakMap,u={},d={},h={},p=new WeakMap,m=[],b=null,g=!1,y=null,S=null,L=null,E=null,C=null,R=null,f=null,_=new Ct(0,0,0),M=0,A=!1,D=null,B=null,I=null,U=null,V=null,O=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,W=0,G=n.getParameter(n.VERSION);G.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(G)[1]),F=W>=1):G.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),F=W>=2);let Z=null,Se={},be=n.getParameter(n.SCISSOR_BOX),qe=n.getParameter(n.VIEWPORT),he=new qt().fromArray(be),oe=new qt().fromArray(qe);function Ae(z,le,Me,Re){let Ie=new Uint8Array(4),Fe=n.createTexture();n.bindTexture(z,Fe),n.texParameteri(z,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(z,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let et=0;et<Me;et++)z===n.TEXTURE_3D||z===n.TEXTURE_2D_ARRAY?n.texImage3D(le,0,n.RGBA,1,1,Re,0,n.RGBA,n.UNSIGNED_BYTE,Ie):n.texImage2D(le+et,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Ie);return Fe}let Te={};Te[n.TEXTURE_2D]=Ae(n.TEXTURE_2D,n.TEXTURE_2D,1),Te[n.TEXTURE_CUBE_MAP]=Ae(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Te[n.TEXTURE_2D_ARRAY]=Ae(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Te[n.TEXTURE_3D]=Ae(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Ce(n.DEPTH_TEST),o.setFunc(xr),ue(!1),Ee(Eh),Ce(n.CULL_FACE),Y(Us);function Ce(z){u[z]!==!0&&(n.enable(z),u[z]=!0)}function Ve(z){u[z]!==!1&&(n.disable(z),u[z]=!1)}function te(z,le){return z===n.FRAMEBUFFER?h[n.DRAW_FRAMEBUFFER]===le&&h[n.READ_FRAMEBUFFER]===le?!1:(n.bindFramebuffer(n.FRAMEBUFFER,le),h[n.DRAW_FRAMEBUFFER]=le,h[n.READ_FRAMEBUFFER]=le,!0):h[z]===le?!1:(n.bindFramebuffer(z,le),h[z]=le,!0)}function ae(z){return z===n.FRAMEBUFFER&&(z=n.DRAW_FRAMEBUFFER),h[z]||null}function xe(z,le){let Me=m,Re=!1;if(z){Me=p.get(le),Me===void 0&&(Me=[],p.set(le,Me));let Ie=z.textures;if(Me.length!==Ie.length||Me[0]!==n.COLOR_ATTACHMENT0){for(let Fe=0,et=Ie.length;Fe<et;Fe++)Me[Fe]=n.COLOR_ATTACHMENT0+Fe;Me.length=Ie.length,Re=!0}}else Me[0]!==n.BACK&&(Me[0]=n.BACK,Re=!0);Re&&n.drawBuffers(Me)}function re(z){return b!==z?(n.useProgram(z),b=z,!0):!1}let ce={[Fs]:n.FUNC_ADD,[Op]:n.FUNC_SUBTRACT,[Bp]:n.FUNC_REVERSE_SUBTRACT};ce[kp]=n.MIN,ce[zp]=n.MAX;let ze={[Vp]:n.ZERO,[Gp]:n.ONE,[Hp]:n.SRC_COLOR,[Ih]:n.SRC_ALPHA,[Jp]:n.SRC_ALPHA_SATURATE,[Yp]:n.DST_COLOR,[Xp]:n.DST_ALPHA,[Wp]:n.ONE_MINUS_SRC_COLOR,[Lh]:n.ONE_MINUS_SRC_ALPHA,[$p]:n.ONE_MINUS_DST_COLOR,[qp]:n.ONE_MINUS_DST_ALPHA,[Kp]:n.CONSTANT_COLOR,[Zp]:n.ONE_MINUS_CONSTANT_COLOR,[jp]:n.CONSTANT_ALPHA,[Qp]:n.ONE_MINUS_CONSTANT_ALPHA};function Y(z,le,Me,Re,Ie,Fe,et,v,$,X){if(z===Us){g===!0&&(Ve(n.BLEND),g=!1);return}if(g===!1&&(Ce(n.BLEND),g=!0),z!==Fp){if(z!==y||X!==A){if((S!==Fs||C!==Fs)&&(n.blendEquation(n.FUNC_ADD),S=Fs,C=Fs),X)switch(z){case Nr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Rh:n.blendFunc(n.ONE,n.ONE);break;case Ch:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ph:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:xt("WebGLState: Invalid blending: ",z);break}else switch(z){case Nr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Rh:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Ch:xt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ph:xt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:xt("WebGLState: Invalid blending: ",z);break}L=null,E=null,R=null,f=null,_.set(0,0,0),M=0,y=z,A=X}return}Ie=Ie||le,Fe=Fe||Me,et=et||Re,(le!==S||Ie!==C)&&(n.blendEquationSeparate(ce[le],ce[Ie]),S=le,C=Ie),(Me!==L||Re!==E||Fe!==R||et!==f)&&(n.blendFuncSeparate(ze[Me],ze[Re],ze[Fe],ze[et]),L=Me,E=Re,R=Fe,f=et),(v.equals(_)===!1||$!==M)&&(n.blendColor(v.r,v.g,v.b,$),_.copy(v),M=$),y=z,A=!1}function ye(z,le){z.side===Ri?Ve(n.CULL_FACE):Ce(n.CULL_FACE);let Me=z.side===En;le&&(Me=!Me),ue(Me),z.blending===Nr&&z.transparent===!1?Y(Us):Y(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),o.setFunc(z.depthFunc),o.setTest(z.depthTest),o.setMask(z.depthWrite),r.setMask(z.colorWrite);let Re=z.stencilWrite;a.setTest(Re),Re&&(a.setMask(z.stencilWriteMask),a.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),a.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),Ne(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?Ce(n.SAMPLE_ALPHA_TO_COVERAGE):Ve(n.SAMPLE_ALPHA_TO_COVERAGE)}function ue(z){D!==z&&(z?n.frontFace(n.CW):n.frontFace(n.CCW),D=z)}function Ee(z){z!==Dp?(Ce(n.CULL_FACE),z!==B&&(z===Eh?n.cullFace(n.BACK):z===Np?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Ve(n.CULL_FACE),B=z}function ct(z){z!==I&&(F&&n.lineWidth(z),I=z)}function Ne(z,le,Me){z?(Ce(n.POLYGON_OFFSET_FILL),(U!==le||V!==Me)&&(U=le,V=Me,o.getReversed()&&(le=-le,Me=-Me),n.polygonOffset(le,Me))):Ve(n.POLYGON_OFFSET_FILL)}function lt(z){z?Ce(n.SCISSOR_TEST):Ve(n.SCISSOR_TEST)}function ut(z){z===void 0&&(z=n.TEXTURE0+O-1),Z!==z&&(n.activeTexture(z),Z=z)}function q(z,le,Me){Me===void 0&&(Z===null?Me=n.TEXTURE0+O-1:Me=Z);let Re=Se[Me];Re===void 0&&(Re={type:void 0,texture:void 0},Se[Me]=Re),(Re.type!==z||Re.texture!==le)&&(Z!==Me&&(n.activeTexture(Me),Z=Me),n.bindTexture(z,le||Te[z]),Re.type=z,Re.texture=le)}function Mt(){let z=Se[Z];z!==void 0&&z.type!==void 0&&(n.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function rt(){try{n.compressedTexImage2D(...arguments)}catch(z){xt("WebGLState:",z)}}function ot(){try{n.compressedTexImage3D(...arguments)}catch(z){xt("WebGLState:",z)}}function ee(){try{n.texSubImage2D(...arguments)}catch(z){xt("WebGLState:",z)}}function N(){try{n.texSubImage3D(...arguments)}catch(z){xt("WebGLState:",z)}}function J(){try{n.compressedTexSubImage2D(...arguments)}catch(z){xt("WebGLState:",z)}}function pe(){try{n.compressedTexSubImage3D(...arguments)}catch(z){xt("WebGLState:",z)}}function T(){try{n.texStorage2D(...arguments)}catch(z){xt("WebGLState:",z)}}function x(){try{n.texStorage3D(...arguments)}catch(z){xt("WebGLState:",z)}}function H(){try{n.texImage2D(...arguments)}catch(z){xt("WebGLState:",z)}}function ie(){try{n.texImage3D(...arguments)}catch(z){xt("WebGLState:",z)}}function se(z){return d[z]!==void 0?d[z]:n.getParameter(z)}function we(z,le){d[z]!==le&&(n.pixelStorei(z,le),d[z]=le)}function De(z){he.equals(z)===!1&&(n.scissor(z.x,z.y,z.z,z.w),he.copy(z))}function me(z){oe.equals(z)===!1&&(n.viewport(z.x,z.y,z.z,z.w),oe.copy(z))}function ve(z,le){let Me=l.get(le);Me===void 0&&(Me=new WeakMap,l.set(le,Me));let Re=Me.get(z);Re===void 0&&(Re=n.getUniformBlockIndex(le,z.name),n.uniformBlockBinding(le,Re,Re),Me.set(z,Re))}function Pe(z,le,Me){let Ie=l.get(le).get(z);c[Ie]!==Me&&(n.bindBufferBase(n.UNIFORM_BUFFER,Ie,Me),c[Ie]=Me)}function Ge(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},d={},Z=null,Se={},h={},c={},p=new WeakMap,m=[],b=null,g=!1,y=null,S=null,L=null,E=null,C=null,R=null,f=null,_=new Ct(0,0,0),M=0,A=!1,D=null,B=null,I=null,U=null,V=null,he.set(0,0,n.canvas.width,n.canvas.height),oe.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Ce,disable:Ve,bindFramebuffer:te,getBoundFramebuffer:ae,drawBuffers:xe,useProgram:re,setBlending:Y,setMaterial:ye,setFlipSided:ue,setCullFace:Ee,setLineWidth:ct,setPolygonOffset:Ne,setScissorTest:lt,activeTexture:ut,bindTexture:q,unbindTexture:Mt,compressedTexImage2D:rt,compressedTexImage3D:ot,texImage2D:H,texImage3D:ie,pixelStorei:we,getParameter:se,updateUBOMapping:ve,uniformBlockBinding:Pe,texStorage2D:T,texStorage3D:x,texSubImage2D:ee,texSubImage3D:N,compressedTexSubImage2D:J,compressedTexSubImage3D:pe,scissor:De,viewport:me,reset:Ge}}function zb(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new vt,u=new WeakMap,d=new Set,h,p=new WeakMap,m=new Set,b=new FinalizationRegistry(T=>m.delete(T)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(T,x){return g?new OffscreenCanvas(T,x):Co("canvas")}function S(T,x,H){let ie=1,se=pe(T);if((se.width>H||se.height>H)&&(ie=H/Math.max(se.width,se.height)),ie<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){let we=Math.floor(ie*se.width),De=Math.floor(ie*se.height);h===void 0&&(h=y(we,De));let me=x?y(we,De):h;return me.width=we,me.height=De,me.getContext("2d").drawImage(T,0,0,we,De),wt("WebGLRenderer: Texture has been resized from ("+se.width+"x"+se.height+") to ("+we+"x"+De+")."),me}else return"data"in T&&wt("WebGLRenderer: Image in DataTexture is too big ("+se.width+"x"+se.height+")."),T;return T}function L(T){return T.type===zn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:T.generateMipmaps}function E(T){n.generateMipmap(T)}function C(T){return T.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?n.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function R(T,x,H,ie,se,we=!1){if(T!==null){if(n[T]!==void 0)return n[T];wt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let De;ie&&(De=e.get("EXT_texture_norm16"),De||wt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let me=x;if(x===n.RED&&(H===n.FLOAT&&(me=n.R32F),H===n.HALF_FLOAT&&(me=n.R16F),H===n.UNSIGNED_BYTE&&(me=n.R8),H===n.UNSIGNED_SHORT&&De&&(me=De.R16_EXT),H===n.SHORT&&De&&(me=De.R16_SNORM_EXT)),x===n.RED_INTEGER&&(H===n.UNSIGNED_BYTE&&(me=n.R8UI),H===n.UNSIGNED_SHORT&&(me=n.R16UI),H===n.UNSIGNED_INT&&(me=n.R32UI),H===n.BYTE&&(me=n.R8I),H===n.SHORT&&(me=n.R16I),H===n.INT&&(me=n.R32I)),x===n.RG&&(H===n.FLOAT&&(me=n.RG32F),H===n.HALF_FLOAT&&(me=n.RG16F),H===n.UNSIGNED_BYTE&&(me=n.RG8),H===n.UNSIGNED_SHORT&&De&&(me=De.RG16_EXT),H===n.SHORT&&De&&(me=De.RG16_SNORM_EXT)),x===n.RG_INTEGER&&(H===n.UNSIGNED_BYTE&&(me=n.RG8UI),H===n.UNSIGNED_SHORT&&(me=n.RG16UI),H===n.UNSIGNED_INT&&(me=n.RG32UI),H===n.BYTE&&(me=n.RG8I),H===n.SHORT&&(me=n.RG16I),H===n.INT&&(me=n.RG32I)),x===n.RGB_INTEGER&&(H===n.UNSIGNED_BYTE&&(me=n.RGB8UI),H===n.UNSIGNED_SHORT&&(me=n.RGB16UI),H===n.UNSIGNED_INT&&(me=n.RGB32UI),H===n.BYTE&&(me=n.RGB8I),H===n.SHORT&&(me=n.RGB16I),H===n.INT&&(me=n.RGB32I)),x===n.RGBA_INTEGER&&(H===n.UNSIGNED_BYTE&&(me=n.RGBA8UI),H===n.UNSIGNED_SHORT&&(me=n.RGBA16UI),H===n.UNSIGNED_INT&&(me=n.RGBA32UI),H===n.BYTE&&(me=n.RGBA8I),H===n.SHORT&&(me=n.RGBA16I),H===n.INT&&(me=n.RGBA32I)),x===n.RGB&&(H===n.UNSIGNED_SHORT&&De&&(me=De.RGB16_EXT),H===n.SHORT&&De&&(me=De.RGB16_SNORM_EXT),H===n.UNSIGNED_INT_5_9_9_9_REV&&(me=n.RGB9_E5),H===n.UNSIGNED_INT_10F_11F_11F_REV&&(me=n.R11F_G11F_B10F)),x===n.RGBA){let ve=we?Ro:Nt.getTransfer(se);H===n.FLOAT&&(me=n.RGBA32F),H===n.HALF_FLOAT&&(me=n.RGBA16F),H===n.UNSIGNED_BYTE&&(me=ve===Vt?n.SRGB8_ALPHA8:n.RGBA8),H===n.UNSIGNED_SHORT&&De&&(me=De.RGBA16_EXT),H===n.SHORT&&De&&(me=De.RGBA16_SNORM_EXT),H===n.UNSIGNED_SHORT_4_4_4_4&&(me=n.RGBA4),H===n.UNSIGNED_SHORT_5_5_5_1&&(me=n.RGB5_A1)}return(me===n.R16F||me===n.R32F||me===n.RG16F||me===n.RG32F||me===n.RGBA16F||me===n.RGBA32F)&&e.get("EXT_color_buffer_float"),me}function f(T,x){let H;return T?x===null||x===ci||x===Bs?H=n.DEPTH24_STENCIL8:x===zn?H=n.DEPTH32F_STENCIL8:x===Ur&&(H=n.DEPTH24_STENCIL8,wt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===ci||x===Bs?H=n.DEPTH_COMPONENT24:x===zn?H=n.DEPTH_COMPONENT32F:x===Ur&&(H=n.DEPTH_COMPONENT16),H}function _(T,x){return L(T)===!0||T.isFramebufferTexture&&T.minFilter!==Qt&&T.minFilter!==bn?Math.log2(Math.max(x.width,x.height))+1:T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?x.mipmaps.length:1}function M(T){let x=new WeakRef(T);i.get(T).__ref=x,m.add(x),b.register(T,x,x)}function A(T){let x=i.get(T).__ref;x!==void 0&&(m.delete(x),b.unregister(x))}function D(T){I(T.target)}function B(T){U(T.target)}function I(T){T.removeEventListener("dispose",D),A(T),O(T),T.isVideoTexture&&u.delete(T),T.isHTMLTexture&&d.delete(T)}function U(T){T.removeEventListener("dispose",B),A(T),W(T)}function V(){for(let T of m){let x=T.deref();x!==void 0&&(x.isRenderTarget===!0?U(x):I(x))}m.clear(),d.clear()}function O(T){let x=i.get(T);if(x.__webglInit===void 0)return;let H=T.source,ie=p.get(H);if(ie){let se=ie[x.__cacheKey];se.usedTimes--,se.usedTimes===0&&F(T),Object.keys(ie).length===0&&p.delete(H)}i.remove(T)}function F(T){let x=i.get(T);n.deleteTexture(x.__webglTexture);let H=T.source,ie=p.get(H);delete ie[x.__cacheKey],o.memory.textures--}function W(T){let x=i.get(T);x.__depthDisposeCallback&&x.__depthDisposeCallback();let H=T.depthTexture;if(H&&H.renderTarget===T&&I(H),T.isWebGLCubeRenderTarget)for(let se=0;se<6;se++){if(Array.isArray(x.__webglFramebuffer[se]))for(let we=0;we<x.__webglFramebuffer[se].length;we++)n.deleteFramebuffer(x.__webglFramebuffer[se][we]);else n.deleteFramebuffer(x.__webglFramebuffer[se]);x.__webglDepthbuffer&&n.deleteRenderbuffer(x.__webglDepthbuffer[se])}else{if(Array.isArray(x.__webglFramebuffer))for(let se=0;se<x.__webglFramebuffer.length;se++)n.deleteFramebuffer(x.__webglFramebuffer[se]);else n.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&n.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&n.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let se=0;se<x.__webglColorRenderbuffer.length;se++)x.__webglColorRenderbuffer[se]&&n.deleteRenderbuffer(x.__webglColorRenderbuffer[se]);x.__webglDepthRenderbuffer&&n.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let ie=T.textures;for(let se=0,we=ie.length;se<we;se++){let De=i.get(ie[se]);De.__webglTexture&&(n.deleteTexture(De.__webglTexture),o.memory.textures--),i.remove(ie[se])}i.remove(T)}let G=0;function Z(){G=0}function Se(){return G}function be(T){G=T}function qe(){let T=G;return T>=s.maxTextures&&wt("WebGLTextures: Trying to use "+(T+1)+" texture units while this GPU supports only "+s.maxTextures),G+=1,T}function he(T){let x=[];return x.push(T.wrapS),x.push(T.wrapT),x.push(T.wrapR||0),x.push(T.magFilter),x.push(T.minFilter),x.push(T.anisotropy),x.push(T.internalFormat),x.push(T.format),x.push(T.type),x.push(T.generateMipmaps),x.push(T.mipmapsAutoUpdate),x.push(T.premultiplyAlpha),x.push(T.flipY),x.push(T.unpackAlignment),x.push(T.colorSpace),x.join()}function oe(T,x){let H=i.get(T);if(T.isVideoTexture&&N(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&H.__version!==T.version){let ie=T.image;if(ie===null)wt("WebGLRenderer: Texture marked for update but no image data found.");else if(ie.complete===!1)wt("WebGLRenderer: Texture marked for update but image is incomplete");else{Y(H,T,x);return}}else T.isExternalTexture&&(H.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,H.__webglTexture,n.TEXTURE0+x)}function Ae(T,x){let H=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&H.__version!==T.version){Y(H,T,x);return}else T.isExternalTexture&&(H.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,H.__webglTexture,n.TEXTURE0+x)}function Te(T,x){let H=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&H.__version!==T.version){Y(H,T,x);return}t.bindTexture(n.TEXTURE_3D,H.__webglTexture,n.TEXTURE0+x)}function Ce(T,x){let H=i.get(T);if(T.version>0&&H.__version!==T.version){ye(H,T,x);return}t.bindTexture(n.TEXTURE_CUBE_MAP,H.__webglTexture,n.TEXTURE0+x)}let Ve={[Sr]:n.REPEAT,[xi]:n.CLAMP_TO_EDGE,[Cc]:n.MIRRORED_REPEAT},te={[Qt]:n.NEAREST,[tl]:n.NEAREST_MIPMAP_NEAREST,[Vh]:n.NEAREST_MIPMAP_LINEAR,[bn]:n.LINEAR,[nm]:n.LINEAR_MIPMAP_NEAREST,[Os]:n.LINEAR_MIPMAP_LINEAR},ae={[om]:n.NEVER,[Kh]:n.ALWAYS,[am]:n.LESS,[$h]:n.LEQUAL,[cm]:n.EQUAL,[Jh]:n.GEQUAL,[lm]:n.GREATER,[um]:n.NOTEQUAL};function xe(T,x){let H=x.magFilter,ie=x.minFilter;if(x.type===zn&&x.format!==bi&&x.format!==Pi&&e.has("OES_texture_float_linear")===!1&&((H!==Qt||ie!==Qt&&ie!==tl)&&Si("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),H=Qt,ie=ie!==Qt&&ie!==bn&&x.mipmaps.length>0?tl:Qt),n.texParameteri(T,n.TEXTURE_WRAP_S,Ve[x.wrapS]),n.texParameteri(T,n.TEXTURE_WRAP_T,Ve[x.wrapT]),(T===n.TEXTURE_3D||T===n.TEXTURE_2D_ARRAY)&&n.texParameteri(T,n.TEXTURE_WRAP_R,Ve[x.wrapR]),n.texParameteri(T,n.TEXTURE_MAG_FILTER,te[H]),n.texParameteri(T,n.TEXTURE_MIN_FILTER,te[ie]),x.compareFunction&&(n.texParameteri(T,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(T,n.TEXTURE_COMPARE_FUNC,ae[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Qt||x.minFilter!==Vh&&x.minFilter!==Os||x.type===zn&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||i.get(x).__currentAnisotropy){let se=e.get("EXT_texture_filter_anisotropic");n.texParameterf(T,se.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),i.get(x).__currentAnisotropy=x.anisotropy}}}function re(T,x){let H=!1;T.__webglInit===void 0&&(T.__webglInit=!0,x.addEventListener("dispose",D),M(x));let ie=x.source,se=p.get(ie);se===void 0&&(se={},p.set(ie,se));let we=he(x);if(we!==T.__cacheKey){se[we]===void 0&&(se[we]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,H=!0),se[we].usedTimes++;let De=se[T.__cacheKey];De!==void 0&&(se[T.__cacheKey].usedTimes--,De.usedTimes===0&&F(x)),T.__cacheKey=we,T.__webglTexture=se[we].texture}return H}function ce(T,x,H){return Math.floor(Math.floor(T/H)/x)}function ze(T,x,H,ie){let we=T.updateRanges;if(we.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,x.width,x.height,H,ie,x.data);else{we.sort((Ge,z)=>Ge.start-z.start);let De=0;for(let Ge=1;Ge<we.length;Ge++){let z=we[De],le=we[Ge],Me=z.start+z.count,Re=ce(le.start,x.width,4),Ie=ce(z.start,x.width,4);le.start<=Me+1&&Re===Ie&&ce(le.start+le.count-1,x.width,4)===Re?z.count=Math.max(z.count,le.start+le.count-z.start):(++De,we[De]=le)}we.length=De+1;let me=t.getParameter(n.UNPACK_ROW_LENGTH),ve=t.getParameter(n.UNPACK_SKIP_PIXELS),Pe=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,x.width);for(let Ge=0,z=we.length;Ge<z;Ge++){let le=we[Ge],Me=Math.floor(le.start/4),Re=Math.ceil(le.count/4),Ie=Me%x.width,Fe=Math.floor(Me/x.width),et=Re,v=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,Ie),t.pixelStorei(n.UNPACK_SKIP_ROWS,Fe),t.texSubImage2D(n.TEXTURE_2D,0,Ie,Fe,et,v,H,ie,x.data)}T.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,me),t.pixelStorei(n.UNPACK_SKIP_PIXELS,ve),t.pixelStorei(n.UNPACK_SKIP_ROWS,Pe)}}function Y(T,x,H){let ie=n.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(ie=n.TEXTURE_2D_ARRAY),x.isData3DTexture&&(ie=n.TEXTURE_3D);let se=re(T,x),we=x.source;t.bindTexture(ie,T.__webglTexture,n.TEXTURE0+H);let De=i.get(we);if(we.version!==De.__version||se===!0){if(t.activeTexture(n.TEXTURE0+H),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let v=Nt.getPrimaries(Nt.workingColorSpace),$=x.colorSpace===Ji?null:Nt.getPrimaries(x.colorSpace),X=x.colorSpace===Ji||v===$?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,X)}t.pixelStorei(n.UNPACK_ALIGNMENT,x.unpackAlignment);let ve=S(x.image,!1,s.maxTextureSize);ve=J(x,ve);let Pe=r.convert(x.format,x.colorSpace),Ge=r.convert(x.type),z=R(x.internalFormat,Pe,Ge,x.normalized,x.colorSpace,x.isVideoTexture);xe(ie,x);let le,Me=x.mipmaps,Re=x.isVideoTexture!==!0,Ie=De.__version===void 0||se===!0,Fe=we.dataReady,et=_(x,ve);if(x.isDepthTexture)z=f(x.format===Pi,x.type),Ie&&(Re?t.texStorage2D(n.TEXTURE_2D,1,z,ve.width,ve.height):t.texImage2D(n.TEXTURE_2D,0,z,ve.width,ve.height,0,Pe,Ge,null));else if(x.isDataTexture)if(Me.length>0){Re&&Ie&&t.texStorage2D(n.TEXTURE_2D,et,z,Me[0].width,Me[0].height);for(let v=0,$=Me.length;v<$;v++)le=Me[v],Re?Fe&&t.texSubImage2D(n.TEXTURE_2D,v,0,0,le.width,le.height,Pe,Ge,le.data):t.texImage2D(n.TEXTURE_2D,v,z,le.width,le.height,0,Pe,Ge,le.data);x.generateMipmaps=!1}else Re?(Ie&&t.texStorage2D(n.TEXTURE_2D,et,z,ve.width,ve.height),Fe&&ze(x,ve,Pe,Ge)):t.texImage2D(n.TEXTURE_2D,0,z,ve.width,ve.height,0,Pe,Ge,ve.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){Re&&Ie&&t.texStorage3D(n.TEXTURE_2D_ARRAY,et,z,Me[0].width,Me[0].height,ve.depth);for(let v=0,$=Me.length;v<$;v++)if(le=Me[v],x.format!==ui)if(Pe!==null)if(Re){if(Fe)if(x.layerUpdates.size>0){let X=nf(le.width,le.height,x.format,x.type);for(let j of x.layerUpdates){let ge=le.data.subarray(j*X/le.data.BYTES_PER_ELEMENT,(j+1)*X/le.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,v,0,0,j,le.width,le.height,1,Pe,ge)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,v,0,0,0,le.width,le.height,ve.depth,Pe,le.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,v,z,le.width,le.height,ve.depth,0,le.data,0,0);else wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Re?Fe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,v,0,0,0,le.width,le.height,ve.depth,Pe,Ge,le.data):t.texImage3D(n.TEXTURE_2D_ARRAY,v,z,le.width,le.height,ve.depth,0,Pe,Ge,le.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{Re&&Ie&&t.texStorage2D(n.TEXTURE_2D,et,z,Me[0].width,Me[0].height);for(let v=0,$=Me.length;v<$;v++)le=Me[v],x.format!==ui?Pe!==null?Re?Fe&&t.compressedTexSubImage2D(n.TEXTURE_2D,v,0,0,le.width,le.height,Pe,le.data):t.compressedTexImage2D(n.TEXTURE_2D,v,z,le.width,le.height,0,le.data):wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Re?Fe&&t.texSubImage2D(n.TEXTURE_2D,v,0,0,le.width,le.height,Pe,Ge,le.data):t.texImage2D(n.TEXTURE_2D,v,z,le.width,le.height,0,Pe,Ge,le.data)}else if(x.isDataArrayTexture)if(Re){if(Ie&&t.texStorage3D(n.TEXTURE_2D_ARRAY,et,z,ve.width,ve.height,ve.depth),Fe)if(x.layerUpdates.size>0){let v=nf(ve.width,ve.height,x.format,x.type);for(let $ of x.layerUpdates){let X=ve.data.subarray($*v/ve.data.BYTES_PER_ELEMENT,($+1)*v/ve.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,$,ve.width,ve.height,1,Pe,Ge,X)}x.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ve.width,ve.height,ve.depth,Pe,Ge,ve.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,z,ve.width,ve.height,ve.depth,0,Pe,Ge,ve.data);else if(x.isData3DTexture)Re?(Ie&&t.texStorage3D(n.TEXTURE_3D,et,z,ve.width,ve.height,ve.depth),Fe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ve.width,ve.height,ve.depth,Pe,Ge,ve.data)):t.texImage3D(n.TEXTURE_3D,0,z,ve.width,ve.height,ve.depth,0,Pe,Ge,ve.data);else if(x.isFramebufferTexture){if(Ie)if(Re)t.texStorage2D(n.TEXTURE_2D,et,z,ve.width,ve.height);else{let v=ve.width,$=ve.height;for(let X=0;X<et;X++)t.texImage2D(n.TEXTURE_2D,X,z,v,$,0,Pe,Ge,null),v>>=1,$>>=1}}else if(x.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){let v=n.canvas;if(v.getAttribute("content")!=="drawable"&&v.setAttribute("content","drawable"),ve.hasAttribute("drawable")||ve.setAttribute("drawable",""),ve.parentNode!==v){v.appendChild(ve),d.add(x),v.onpaint=ge=>{let Le=ge.changedElements;for(let Be of d)Le.includes(Be.image)&&(Be.needsUpdate=!0)},v.requestPaint();return}let $;try{$=v.getElementImageDefaultSize(ve)}catch(ge){if(ge.name!=="InvalidStateError")throw ge;v.requestPaint();return}let X=Math.ceil($.width),j=Math.ceil($.height);if(X===0||j===0)return;(Ie||T.__width!==X||T.__height!==j)&&(t.texImage2D(n.TEXTURE_2D,0,n.RGBA8,X,j,0,n.RGBA,n.UNSIGNED_BYTE,null),T.__width=X,T.__height=j),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,ve,{width:X,height:j}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Me.length>0){if(Re&&Ie){let v=pe(Me[0]);t.texStorage2D(n.TEXTURE_2D,et,z,v.width,v.height)}for(let v=0,$=Me.length;v<$;v++)le=Me[v],Re?Fe&&t.texSubImage2D(n.TEXTURE_2D,v,0,0,Pe,Ge,le):t.texImage2D(n.TEXTURE_2D,v,z,Pe,Ge,le);x.generateMipmaps=!1}else if(Re){if(Ie){let v=pe(ve);t.texStorage2D(n.TEXTURE_2D,et,z,v.width,v.height)}Fe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Pe,Ge,ve)}else t.texImage2D(n.TEXTURE_2D,0,z,Pe,Ge,ve);L(x)&&x.mipmapsAutoUpdate===!0&&E(ie),De.__version=we.version,x.onUpdate&&x.onUpdate(x)}T.__version=x.version}function ye(T,x,H){if(x.image.length!==6)return;let ie=re(T,x),se=x.source;t.bindTexture(n.TEXTURE_CUBE_MAP,T.__webglTexture,n.TEXTURE0+H);let we=i.get(se);if(se.version!==we.__version||ie===!0){t.activeTexture(n.TEXTURE0+H);let De=Nt.getPrimaries(Nt.workingColorSpace),me=x.colorSpace===Ji?null:Nt.getPrimaries(x.colorSpace),ve=x.colorSpace===Ji||De===me?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,x.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ve);let Pe=x.isCompressedTexture||x.image[0].isCompressedTexture,Ge=x.image[0]&&x.image[0].isDataTexture,z=[];for(let j=0;j<6;j++)!Pe&&!Ge?z[j]=S(x.image[j],!0,s.maxCubemapSize):z[j]=Ge?x.image[j].image:x.image[j],z[j]=J(x,z[j]);let le=z[0],Me=r.convert(x.format,x.colorSpace),Re=r.convert(x.type),Ie=R(x.internalFormat,Me,Re,x.normalized,x.colorSpace),Fe=x.isVideoTexture!==!0,et=we.__version===void 0||ie===!0,v=se.dataReady,$=_(x,le);xe(n.TEXTURE_CUBE_MAP,x);let X;if(x.isDepthTexture){if(Ie=f(x.format===Pi,x.type),et)if(Fe)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,Ie,le.width,le.height);else for(let j=0;j<6;j++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Ie,le.width,le.height,0,Me,Re,null)}else if(Pe){Fe&&et&&t.texStorage2D(n.TEXTURE_CUBE_MAP,$,Ie,le.width,le.height);for(let j=0;j<6;j++){X=z[j].mipmaps;for(let ge=0;ge<X.length;ge++){let Le=X[ge];x.format!==ui?Me!==null?Fe?v&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ge,0,0,Le.width,Le.height,Me,Le.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ge,Ie,Le.width,Le.height,0,Le.data):wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Fe?v&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ge,0,0,Le.width,Le.height,Me,Re,Le.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ge,Ie,Le.width,Le.height,0,Me,Re,Le.data)}}}else{if(X=x.mipmaps,Fe&&et){X.length>0&&$++;let j=pe(z[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,$,Ie,j.width,j.height)}for(let j=0;j<6;j++)if(Ge){Fe?v&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,z[j].width,z[j].height,Me,Re,z[j].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Ie,z[j].width,z[j].height,0,Me,Re,z[j].data);for(let ge=0;ge<X.length;ge++){let Be=X[ge].image[j].image;Fe?v&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ge+1,0,0,Be.width,Be.height,Me,Re,Be.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ge+1,Ie,Be.width,Be.height,0,Me,Re,Be.data)}}else{Fe?v&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Me,Re,z[j]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Ie,Me,Re,z[j]);for(let ge=0;ge<X.length;ge++){let Le=X[ge];Fe?v&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ge+1,0,0,Me,Re,Le.image[j]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+j,ge+1,Ie,Me,Re,Le.image[j])}}}L(x)&&x.mipmapsAutoUpdate===!0&&E(n.TEXTURE_CUBE_MAP),we.__version=se.version,x.onUpdate&&x.onUpdate(x)}T.__version=x.version}function ue(T,x,H,ie,se,we){let De=r.convert(H.format,H.colorSpace),me=r.convert(H.type),ve=R(H.internalFormat,De,me,H.normalized,H.colorSpace),Pe=i.get(x),Ge=i.get(H);if(Ge.__renderTarget=x,!Pe.__hasExternalTextures){let z=Math.max(1,x.width>>we),le=Math.max(1,x.height>>we);se===n.TEXTURE_3D||se===n.TEXTURE_2D_ARRAY?t.texImage3D(se,we,ve,z,le,x.depth,0,De,me,null):t.texImage2D(se,we,ve,z,le,0,De,me,null)}t.bindFramebuffer(n.FRAMEBUFFER,T),ee(x)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ie,se,Ge.__webglTexture,0,ot(x)):(se===n.TEXTURE_2D||se>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ie,se,Ge.__webglTexture,we),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Ee(T,x,H){if(n.bindRenderbuffer(n.RENDERBUFFER,T),x.depthBuffer){let ie=x.depthTexture,se=ie&&ie.isDepthTexture?ie.type:null,we=f(x.stencilBuffer,se),De=x.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ee(x)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ot(x),we,x.width,x.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,ot(x),we,x.width,x.height):n.renderbufferStorage(n.RENDERBUFFER,we,x.width,x.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,De,n.RENDERBUFFER,T)}else{let ie=x.textures;for(let se=0;se<ie.length;se++){let we=ie[se],De=r.convert(we.format,we.colorSpace),me=r.convert(we.type),ve=R(we.internalFormat,De,me,we.normalized,we.colorSpace);ee(x)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ot(x),ve,x.width,x.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,ot(x),ve,x.width,x.height):n.renderbufferStorage(n.RENDERBUFFER,ve,x.width,x.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function ct(T,x,H){let ie=x.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,T),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let se=i.get(x.depthTexture);se.__renderTarget=x;let we=ie?x.depthTexture.image[0]:x.depthTexture.image;(!se.__webglTexture||we.width!==x.width||we.height!==x.height)&&(we.width=x.width,we.height=x.height,x.depthTexture.needsUpdate=!0),ie?Ce(x.depthTexture,0):oe(x.depthTexture,0);let De=se.__webglTexture,me=ot(x),ve=ie?n.TEXTURE_CUBE_MAP_POSITIVE_X+H:n.TEXTURE_2D,Pe=x.depthTexture.format===Pi?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(x.depthTexture.format===bi)ee(x)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Pe,ve,De,0,me):n.framebufferTexture2D(n.FRAMEBUFFER,Pe,ve,De,0);else if(x.depthTexture.format===Pi)ee(x)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Pe,ve,De,0,me):n.framebufferTexture2D(n.FRAMEBUFFER,Pe,ve,De,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ne(T){let x=i.get(T),H=T.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==T.depthTexture){let ie=T.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),ie){let se=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,ie.removeEventListener("dispose",se)};ie.addEventListener("dispose",se),x.__depthDisposeCallback=se}x.__boundDepthTexture=ie}if(T.depthTexture&&!x.__autoAllocateDepthBuffer)if(H)for(let ie=0;ie<6;ie++)ct(x.__webglFramebuffer[ie],T,ie);else T.texture.mipmaps.length>0?ct(x.__webglFramebuffer[0],T,0):ct(x.__webglFramebuffer,T,0);else if(H){x.__webglDepthbuffer=[];for(let ie=0;ie<6;ie++)if(t.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer[ie]),x.__webglDepthbuffer[ie]===void 0)x.__webglDepthbuffer[ie]=n.createRenderbuffer(),Ee(x.__webglDepthbuffer[ie],T,!1);else{let se=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,we=x.__webglDepthbuffer[ie];n.bindRenderbuffer(n.RENDERBUFFER,we),n.framebufferRenderbuffer(n.FRAMEBUFFER,se,n.RENDERBUFFER,we)}}else if(T.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=n.createRenderbuffer(),Ee(x.__webglDepthbuffer,T,!1);else{let se=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,we=x.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,we),n.framebufferRenderbuffer(n.FRAMEBUFFER,se,n.RENDERBUFFER,we)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function lt(T,x,H){let ie=i.get(T);x!==void 0&&ue(ie.__webglFramebuffer,T,T.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),H!==void 0&&Ne(T)}function ut(T){let x=T.texture,H=i.get(T),ie=i.get(x);T.addEventListener("dispose",B),M(T);let se=T.textures,we=T.isWebGLCubeRenderTarget===!0,De=se.length>1;if(De||(ie.__webglTexture===void 0&&(ie.__webglTexture=n.createTexture()),ie.__version=x.version,o.memory.textures++),we){H.__webglFramebuffer=[];for(let me=0;me<6;me++)if(x.mipmaps.length>0){H.__webglFramebuffer[me]=[];for(let ve=0;ve<x.mipmaps.length;ve++)H.__webglFramebuffer[me][ve]=n.createFramebuffer()}else H.__webglFramebuffer[me]=n.createFramebuffer()}else{if(x.mipmaps.length>0){H.__webglFramebuffer=[];for(let me=0;me<x.mipmaps.length;me++)H.__webglFramebuffer[me]=n.createFramebuffer()}else H.__webglFramebuffer=n.createFramebuffer();if(De)for(let me=0,ve=se.length;me<ve;me++){let Pe=i.get(se[me]);Pe.__webglTexture===void 0&&(Pe.__webglTexture=n.createTexture(),o.memory.textures++)}if(T.samples>0&&ee(T)===!1){H.__webglMultisampledFramebuffer=n.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let me=0;me<se.length;me++){let ve=se[me];H.__webglColorRenderbuffer[me]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,H.__webglColorRenderbuffer[me]);let Pe=r.convert(ve.format,ve.colorSpace),Ge=r.convert(ve.type),z=R(ve.internalFormat,Pe,Ge,ve.normalized,ve.colorSpace,T.isXRRenderTarget===!0),le=ot(T);n.renderbufferStorageMultisample(n.RENDERBUFFER,le,z,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+me,n.RENDERBUFFER,H.__webglColorRenderbuffer[me])}n.bindRenderbuffer(n.RENDERBUFFER,null),T.depthBuffer&&(H.__webglDepthRenderbuffer=n.createRenderbuffer(),Ee(H.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(we){t.bindTexture(n.TEXTURE_CUBE_MAP,ie.__webglTexture),xe(n.TEXTURE_CUBE_MAP,x);for(let me=0;me<6;me++)if(x.mipmaps.length>0)for(let ve=0;ve<x.mipmaps.length;ve++)ue(H.__webglFramebuffer[me][ve],T,x,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+me,ve);else ue(H.__webglFramebuffer[me],T,x,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+me,0);L(x)?E(n.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}else if(De){for(let me=0,ve=se.length;me<ve;me++){let Pe=se[me],Ge=i.get(Pe),z=n.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(z=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(z,Ge.__webglTexture),xe(z,Pe),ue(H.__webglFramebuffer,T,Pe,n.COLOR_ATTACHMENT0+me,z,0),L(Pe)&&E(z)}t.unbindTexture()}else{let me=n.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(me=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(me,ie.__webglTexture),xe(me,x),x.mipmaps.length>0)for(let ve=0;ve<x.mipmaps.length;ve++)ue(H.__webglFramebuffer[ve],T,x,n.COLOR_ATTACHMENT0,me,ve);else ue(H.__webglFramebuffer,T,x,n.COLOR_ATTACHMENT0,me,0);L(x)?E(me):x.mipmaps.length>0&&n.texParameteri(me,n.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}T.depthBuffer&&Ne(T)}function q(T){let x=T.textures;for(let H=0,ie=x.length;H<ie;H++){let se=x[H];if(L(se)&&se.mipmapsAutoUpdate===!0){let we=C(T),De=i.get(se).__webglTexture;t.bindTexture(we,De),E(we),t.unbindTexture()}}}let Mt=[];function rt(T){if(T.samples>0){if(ee(T)===!1){let x=T.textures,H=T.width,ie=T.height,se=n.COLOR_BUFFER_BIT,we=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,De=i.get(T),me=x.length>1;if(me)for(let Pe=0;Pe<x.length;Pe++)t.bindFramebuffer(n.FRAMEBUFFER,De.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pe,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,De.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pe,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,De.__webglMultisampledFramebuffer),T.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,De.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,De.__webglFramebuffer);for(let Pe=0;Pe<x.length;Pe++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(se|=n.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(se|=n.STENCIL_BUFFER_BIT)),me){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,De.__webglColorRenderbuffer[Pe]);let Ge=i.get(x[Pe]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ge,0)}n.blitFramebuffer(0,0,H,ie,0,0,H,ie,se,n.NEAREST),c===!0&&(Mt.length=0,Mt.push(n.COLOR_ATTACHMENT0+Pe),T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&Mt.push(we),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Mt))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),me)for(let Pe=0;Pe<x.length;Pe++){t.bindFramebuffer(n.FRAMEBUFFER,De.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pe,n.RENDERBUFFER,De.__webglColorRenderbuffer[Pe]);let Ge=i.get(x[Pe]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,De.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pe,n.TEXTURE_2D,Ge,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,De.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&c){let x=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[x])}}}function ot(T){return Math.min(s.maxSamples,T.samples)}function ee(T){let x=i.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function N(T){let x=o.render.frame;u.get(T)!==x&&(u.set(T,x),T.update())}function J(T,x){let H=T.colorSpace,ie=T.format,se=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||H!==Eo&&H!==Ji&&(Nt.getTransfer(H)===Vt?(ie!==ui||se!==Pn)&&wt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):xt("WebGLTextures: Unsupported texture color space:",H)),x}function pe(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(l.width=T.naturalWidth||T.width,l.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(l.width=T.displayWidth,l.height=T.displayHeight):(l.width=T.width,l.height=T.height),l}this.allocateTextureUnit=qe,this.resetTextureUnits=Z,this.getTextureUnits=Se,this.setTextureUnits=be,this.setTexture2D=oe,this.setTexture2DArray=Ae,this.setTexture3D=Te,this.setTextureCube=Ce,this.rebindTextures=lt,this.setupRenderTarget=ut,this.updateRenderTargetMipmap=q,this.updateMultisampleRenderTarget=rt,this.setupDepthRenderbuffer=Ne,this.setupFrameBufferTexture=ue,this.useMultisampledRTT=ee,this.dispose=V}function Vb(n,e){function t(i,s=Ji){let r,o=Nt.getTransfer(s);if(i===Pn)return n.UNSIGNED_BYTE;if(i===il)return n.UNSIGNED_SHORT_4_4_4_4;if(i===sl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Wh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Xh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Gh)return n.BYTE;if(i===Hh)return n.SHORT;if(i===Ur)return n.UNSIGNED_SHORT;if(i===nl)return n.INT;if(i===ci)return n.UNSIGNED_INT;if(i===zn)return n.FLOAT;if(i===li)return n.HALF_FLOAT;if(i===qh)return n.ALPHA;if(i===Yh)return n.RGB;if(i===ui)return n.RGBA;if(i===bi)return n.DEPTH_COMPONENT;if(i===Pi)return n.DEPTH_STENCIL;if(i===rl)return n.RED;if(i===ol)return n.RED_INTEGER;if(i===xs)return n.RG;if(i===al)return n.RG_INTEGER;if(i===cl)return n.RGBA_INTEGER;if(i===sa||i===ra||i===oa||i===aa)if(o===Vt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===sa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===oa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===aa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===sa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ra)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===oa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===aa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ll||i===ul||i===hl||i===fl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===ll)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ul)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===hl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===fl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===dl||i===pl||i===ml||i===gl||i===yl||i===ca||i===_l)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===dl||i===pl)return o===Vt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===ml)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===gl)return r.COMPRESSED_R11_EAC;if(i===yl)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ca)return r.COMPRESSED_RG11_EAC;if(i===_l)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===vl||i===xl||i===Sl||i===Ml||i===bl||i===wl||i===Al||i===Tl||i===El||i===Rl||i===Cl||i===Pl||i===Il||i===Ll)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===vl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===xl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Sl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ml)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===bl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===wl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Al)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Tl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===El)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Rl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Cl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Pl)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Il)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Ll)return o===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Dl||i===Nl||i===Ul)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Dl)return o===Vt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Nl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ul)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Fl||i===Ol||i===la||i===Bl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Fl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Ol)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===la)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Bl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Bs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var Gb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Hb=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,_f=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Ho(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Ei({vertexShader:Gb,fragmentShader:Hb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Tn(new qo(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},vf=class extends wi{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,d=null,h=null,p=null,m=null,b=typeof XRWebGLBinding<"u",g=new _f,y={},S=t.getContextAttributes(),L=null,E=null,C=[],R=[],f=new vt,_=null,M=null,A=new Mn;A.viewport=new qt;let D=new Mn;D.viewport=new qt;let B=[A,D],I=new jc,U=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(he){let oe=C[he];return oe===void 0&&(oe=new Tr,C[he]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function(he){let oe=C[he];return oe===void 0&&(oe=new Tr,C[he]=oe),oe.getGripSpace()},this.getHand=function(he){let oe=C[he];return oe===void 0&&(oe=new Tr,C[he]=oe),oe.getHandSpace()};function O(he){let oe=R.indexOf(he.inputSource);if(oe===-1)return;let Ae=C[oe];Ae!==void 0&&(Ae.update(he.inputSource,he.frame,l||o),Ae.dispatchEvent({type:he.type,data:he.inputSource}))}function F(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",F),s.removeEventListener("inputsourceschange",W);for(let he=0;he<C.length;he++){let oe=R[he];oe!==null&&(R[he]=null,C[he].disconnect(oe))}U=null,V=null,g.reset();for(let he in y)delete y[he];if(e.setRenderTarget(L),p=null,h=null,d=null,s=null,E=null,qe.stop(),i.isPresenting=!1,e.setPixelRatio(_),e.setSize(f.width,f.height,!1),M!==null){let he=M.camera;he.fov=M.fov,he.zoom=M.zoom,he.updateProjectionMatrix(),M=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(he){r=he,i.isPresenting===!0&&wt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(he){a=he,i.isPresenting===!0&&wt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(he){l=he},this.getBaseLayer=function(){return h!==null?h:p},this.getBinding=function(){return d===null&&b&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(he){if(s=he,s!==null){if(L=e.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",F),s.addEventListener("inputsourceschange",W),S.xrCompatible!==!0&&await t.makeXRCompatible(),_=e.getPixelRatio(),e.getSize(f),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ae=null,Te=null,Ce=null;S.depth&&(Ce=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ae=S.stencil?Pi:bi,Te=S.stencil?Bs:ci);let Ve={colorFormat:t.RGBA8,depthFormat:Ce,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(Ve),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),E=new Fn(h.textureWidth,h.textureHeight,{format:ui,type:Pn,depthTexture:new qi(h.textureWidth,h.textureHeight,Te,void 0,void 0,void 0,void 0,void 0,void 0,Ae),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let Ae={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,Ae),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),E=new Fn(p.framebufferWidth,p.framebufferHeight,{format:ui,type:Pn,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),qe.setContext(s),qe.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function W(he){for(let oe=0;oe<he.removed.length;oe++){let Ae=he.removed[oe],Te=R.indexOf(Ae);Te>=0&&(R[Te]=null,C[Te].disconnect(Ae))}for(let oe=0;oe<he.added.length;oe++){let Ae=he.added[oe],Te=R.indexOf(Ae);if(Te===-1){for(let Ve=0;Ve<C.length;Ve++)if(Ve>=R.length){R.push(Ae),Te=Ve;break}else if(R[Ve]===null){R[Ve]=Ae,Te=Ve;break}if(Te===-1)break}let Ce=C[Te];Ce&&Ce.connect(Ae)}}function G(he,oe){oe===null?he.matrixWorld.copy(he.matrix):he.matrixWorld.multiplyMatrices(oe.matrixWorld,he.matrix),he.matrixWorldInverse.copy(he.matrixWorld).invert()}this.updateCamera=function(he){if(s===null)return;let oe=he.near,Ae=he.far;g.texture!==null&&(g.depthNear>0&&(oe=g.depthNear),g.depthFar>0&&(Ae=g.depthFar)),I.near=D.near=A.near=oe,I.far=D.far=A.far=Ae,(U!==I.near||V!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),U=I.near,V=I.far),I.layers.mask=he.layers.mask|6,A.layers.mask=I.layers.mask&-5,D.layers.mask=I.layers.mask&-3;let Te=he.parent,Ce=I.cameras;G(I,Te);for(let Ve=0;Ve<Ce.length;Ve++)G(Ce[Ve],Te);I.projectionMatrix.copy(A.projectionMatrix),I.projectionMatrixInverse.copy(A.projectionMatrixInverse),M===null&&he.isPerspectiveCamera&&(M={camera:he,fov:he.fov,zoom:he.zoom}),Z(he,I,Te)};function Z(he,oe,Ae){Ae===null?he.matrix.copy(oe.matrixWorld):(he.matrix.copy(Ae.matrixWorld),he.matrix.invert(),he.matrix.multiply(oe.matrixWorld)),he.matrix.decompose(he.position,he.quaternion,he.scale),he.updateMatrixWorld(!0),he.projectionMatrix.copy(oe.projectionMatrix),he.projectionMatrixInverse.copy(oe.projectionMatrixInverse),he.isPerspectiveCamera&&(he.fov=Ic*2*Math.atan(1/he.projectionMatrix.elements[5]),he.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(h===null&&p===null))return c},this.setFoveation=function(he){c=he,h!==null&&(h.fixedFoveation=he),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=he)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(I)},this.getCameraTexture=function(he){return y[he]};let Se=null;function be(he,oe){if(u=oe.getViewerPose(l||o),m=oe,u!==null){let Ae=u.views;p!==null&&(e.setRenderTargetFramebuffer(E,p.framebuffer),e.setRenderTarget(E));let Te=!1;Ae.length!==I.cameras.length&&(I.cameras.length=0,Te=!0);for(let ae=0;ae<Ae.length;ae++){let xe=Ae[ae],re=null;if(p!==null)re=p.getViewport(xe);else{let ze=d.getViewSubImage(h,xe);re=ze.viewport,ae===0&&(e.setRenderTargetTextures(E,ze.colorTexture,ze.depthStencilTexture),e.setRenderTarget(E))}let ce=B[ae];ce===void 0&&(ce=new Mn,ce.layers.enable(ae),ce.viewport=new qt,B[ae]=ce),ce.matrix.fromArray(xe.transform.matrix),ce.matrix.decompose(ce.position,ce.quaternion,ce.scale),ce.projectionMatrix.fromArray(xe.projectionMatrix),ce.projectionMatrixInverse.copy(ce.projectionMatrix).invert(),ce.viewport.set(re.x,re.y,re.width,re.height),ae===0&&(I.matrix.copy(ce.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),Te===!0&&I.cameras.push(ce)}let Ce=s.enabledFeatures;if(Ce&&Ce.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){d=i.getBinding();let ae=d.getDepthInformation(Ae[0]);ae&&ae.isValid&&ae.texture&&g.init(ae,s.renderState)}if(Ce&&Ce.includes("camera-access")&&b){e.state.unbindTexture(),d=i.getBinding();for(let ae=0;ae<Ae.length;ae++){let xe=Ae[ae].camera;if(xe){let re=y[xe];re||(re=new Ho,y[xe]=re);let ce=d.getCameraImage(xe);re.sourceTexture=ce}}}}for(let Ae=0;Ae<C.length;Ae++){let Te=R[Ae],Ce=C[Ae];Te!==null&&Ce!==void 0&&Ce.update(Te,oe,l||o)}Se&&Se(he,oe),oe.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:oe}),m=null}let qe=new Hm;qe.setAnimationLoop(be),this.setAnimationLoop=function(he){Se=he},this.dispose=function(){}}},Wb=new Bt,Qm=new At;Qm.set(-1,0,0,0,1,0,0,0,1);function Xb(n,e){function t(g,y){g.matrixAutoUpdate===!0&&g.updateMatrix(),y.value.copy(g.matrix)}function i(g,y){y.color.getRGB(g.fogColor.value,Qh(n)),y.isFog?(g.fogNear.value=y.near,g.fogFar.value=y.far):y.isFogExp2&&(g.fogDensity.value=y.density)}function s(g,y,S,L,E){y.isNodeMaterial?y.uniformsNeedUpdate=!1:y.isMeshBasicMaterial?r(g,y):y.isMeshLambertMaterial?(r(g,y),y.envMap&&(g.envMapIntensity.value=y.envMapIntensity)):y.isMeshToonMaterial?(r(g,y),d(g,y)):y.isMeshPhongMaterial?(r(g,y),u(g,y),y.envMap&&(g.envMapIntensity.value=y.envMapIntensity)):y.isMeshStandardMaterial?(r(g,y),h(g,y),y.isMeshPhysicalMaterial&&p(g,y,E)):y.isMeshMatcapMaterial?(r(g,y),m(g,y)):y.isMeshDepthMaterial?r(g,y):y.isMeshDistanceMaterial?(r(g,y),b(g,y)):y.isMeshNormalMaterial?r(g,y):y.isLineBasicMaterial?(o(g,y),y.isLineDashedMaterial&&a(g,y)):y.isPointsMaterial?c(g,y,S,L):y.isSpriteMaterial?l(g,y):y.isShadowMaterial?(g.color.value.copy(y.color),g.opacity.value=y.opacity):y.isShaderMaterial&&(y.uniformsNeedUpdate=!1)}function r(g,y){g.opacity.value=y.opacity,y.color&&g.diffuse.value.copy(y.color),y.emissive&&g.emissive.value.copy(y.emissive).multiplyScalar(y.emissiveIntensity),y.map&&(g.map.value=y.map,t(y.map,g.mapTransform)),y.alphaMap&&(g.alphaMap.value=y.alphaMap,t(y.alphaMap,g.alphaMapTransform)),y.bumpMap&&(g.bumpMap.value=y.bumpMap,t(y.bumpMap,g.bumpMapTransform),g.bumpScale.value=y.bumpScale,y.side===En&&(g.bumpScale.value*=-1)),y.normalMap&&(g.normalMap.value=y.normalMap,t(y.normalMap,g.normalMapTransform),g.normalScale.value.copy(y.normalScale),y.side===En&&g.normalScale.value.negate()),y.displacementMap&&(g.displacementMap.value=y.displacementMap,t(y.displacementMap,g.displacementMapTransform),g.displacementScale.value=y.displacementScale,g.displacementBias.value=y.displacementBias),y.emissiveMap&&(g.emissiveMap.value=y.emissiveMap,t(y.emissiveMap,g.emissiveMapTransform)),y.specularMap&&(g.specularMap.value=y.specularMap,t(y.specularMap,g.specularMapTransform)),y.alphaTest>0&&(g.alphaTest.value=y.alphaTest);let S=e.get(y),L=S.envMap,E=S.envMapRotation;L&&(g.envMap.value=L,g.envMapRotation.value.setFromMatrix4(Wb.makeRotationFromEuler(E)).transpose(),L.isCubeTexture&&L.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Qm),g.reflectivity.value=y.reflectivity,g.ior.value=y.ior,g.refractionRatio.value=y.refractionRatio),y.lightMap&&(g.lightMap.value=y.lightMap,g.lightMapIntensity.value=y.lightMapIntensity,t(y.lightMap,g.lightMapTransform)),y.aoMap&&(g.aoMap.value=y.aoMap,g.aoMapIntensity.value=y.aoMapIntensity,t(y.aoMap,g.aoMapTransform))}function o(g,y){g.diffuse.value.copy(y.color),g.opacity.value=y.opacity,y.map&&(g.map.value=y.map,t(y.map,g.mapTransform))}function a(g,y){g.dashSize.value=y.dashSize,g.totalSize.value=y.dashSize+y.gapSize,g.scale.value=y.scale}function c(g,y,S,L){g.diffuse.value.copy(y.color),g.opacity.value=y.opacity,g.size.value=y.size*S,g.scale.value=L*.5,y.map&&(g.map.value=y.map,t(y.map,g.uvTransform)),y.alphaMap&&(g.alphaMap.value=y.alphaMap,t(y.alphaMap,g.alphaMapTransform)),y.alphaTest>0&&(g.alphaTest.value=y.alphaTest)}function l(g,y){g.diffuse.value.copy(y.color),g.opacity.value=y.opacity,g.rotation.value=y.rotation,y.map&&(g.map.value=y.map,t(y.map,g.mapTransform)),y.alphaMap&&(g.alphaMap.value=y.alphaMap,t(y.alphaMap,g.alphaMapTransform)),y.alphaTest>0&&(g.alphaTest.value=y.alphaTest)}function u(g,y){g.specular.value.copy(y.specular),g.shininess.value=Math.max(y.shininess,1e-4)}function d(g,y){y.gradientMap&&(g.gradientMap.value=y.gradientMap)}function h(g,y){g.metalness.value=y.metalness,y.metalnessMap&&(g.metalnessMap.value=y.metalnessMap,t(y.metalnessMap,g.metalnessMapTransform)),g.roughness.value=y.roughness,y.roughnessMap&&(g.roughnessMap.value=y.roughnessMap,t(y.roughnessMap,g.roughnessMapTransform)),y.envMap&&(g.envMapIntensity.value=y.envMapIntensity)}function p(g,y,S){g.ior.value=y.ior,y.diffuseRoughness>0&&(g.diffuseRoughness.value=y.diffuseRoughness,y.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=y.diffuseRoughnessMap,t(y.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),y.sheen>0&&(g.sheenColor.value.copy(y.sheenColor).multiplyScalar(y.sheen),g.sheenRoughness.value=y.sheenRoughness,y.sheenColorMap&&(g.sheenColorMap.value=y.sheenColorMap,t(y.sheenColorMap,g.sheenColorMapTransform)),y.sheenRoughnessMap&&(g.sheenRoughnessMap.value=y.sheenRoughnessMap,t(y.sheenRoughnessMap,g.sheenRoughnessMapTransform))),y.clearcoat>0&&(g.clearcoat.value=y.clearcoat,g.clearcoatRoughness.value=y.clearcoatRoughness,y.clearcoatMap&&(g.clearcoatMap.value=y.clearcoatMap,t(y.clearcoatMap,g.clearcoatMapTransform)),y.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=y.clearcoatRoughnessMap,t(y.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),y.clearcoatNormalMap&&(g.clearcoatNormalMap.value=y.clearcoatNormalMap,t(y.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(y.clearcoatNormalScale),y.side===En&&g.clearcoatNormalScale.value.negate())),y.dispersion>0&&(g.dispersion.value=y.dispersion),y.retroreflectivity>0&&(g.retroreflectivity.value=y.retroreflectivity),y.iridescence>0&&(g.iridescence.value=y.iridescence,g.iridescenceIOR.value=y.iridescenceIOR,g.iridescenceThicknessMinimum.value=y.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=y.iridescenceThicknessMaximum,y.iridescenceMap&&(g.iridescenceMap.value=y.iridescenceMap,t(y.iridescenceMap,g.iridescenceMapTransform)),y.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=y.iridescenceThicknessMap,t(y.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),y.transmission>0&&(g.transmission.value=y.transmission,g.transmissionSamplerMap.value=S.texture,g.transmissionSamplerSize.value.set(S.width,S.height),y.transmissionMap&&(g.transmissionMap.value=y.transmissionMap,t(y.transmissionMap,g.transmissionMapTransform)),g.thickness.value=y.thickness,y.thicknessMap&&(g.thicknessMap.value=y.thicknessMap,t(y.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=y.attenuationDistance,g.attenuationColor.value.copy(y.attenuationColor)),y.anisotropy>0&&(g.anisotropyVector.value.set(y.anisotropy*Math.cos(y.anisotropyRotation),y.anisotropy*Math.sin(y.anisotropyRotation)),y.anisotropyMap&&(g.anisotropyMap.value=y.anisotropyMap,t(y.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=y.specularIntensity,g.specularColor.value.copy(y.specularColor),y.specularColorMap&&(g.specularColorMap.value=y.specularColorMap,t(y.specularColorMap,g.specularColorMapTransform)),y.specularIntensityMap&&(g.specularIntensityMap.value=y.specularIntensityMap,t(y.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,y){y.matcap&&(g.matcap.value=y.matcap)}function b(g,y){let S=e.get(y).light;g.referencePosition.value.setFromMatrixPosition(S.matrixWorld),g.nearDistance.value=S.shadow.camera.near,g.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function qb(n,e,t,i){let s={},r={};function o(S,L){let E=L.program;i.uniformBlockBinding(S,E,s[S.id])}function a(S,L){let E=s[S.id];E===void 0&&(m(S),E=c(S),s[S.id]=E,S.addEventListener("dispose",g));let C=L.program;i.updateUBOMapping(S,C);let R=e.render.frame;r[S.id]!==R&&(l(S),r[S.id]=R)}function c(S){let L=n.createBuffer(),E=S.__size,C=S.usage;return n.bindBuffer(n.UNIFORM_BUFFER,L),n.bufferData(n.UNIFORM_BUFFER,E,C),n.bindBuffer(n.UNIFORM_BUFFER,null),L}function l(S){let L=s[S.id],E=S.uniforms,C=S.__cache;n.bindBuffer(n.UNIFORM_BUFFER,L);for(let R=0,f=E.length;R<f;R++){let _=E[R];if(Array.isArray(_))for(let M=0,A=_.length;M<A;M++)u(_[M],R,M,C);else u(_,R,0,C)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(S,L,E,C){if(h(S,L,E,C)===!0){let R=S.__offset,f=S.value;if(Array.isArray(f)){let _=0;for(let M=0;M<f.length;M++){let A=f[M],D=b(A,!0);d(A,S.__data,_),_+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else d(f,S.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,R,S.__data)}}function d(S,L,E){typeof S=="number"||typeof S=="boolean"?L[E]=S:S.isMatrix3?(L[E]=S.elements[0],L[E+1]=S.elements[1],L[E+2]=S.elements[2],L[E+3]=0,L[E+4]=S.elements[3],L[E+5]=S.elements[4],L[E+6]=S.elements[5],L[E+7]=0,L[E+8]=S.elements[6],L[E+9]=S.elements[7],L[E+10]=S.elements[8],L[E+11]=0):ArrayBuffer.isView(S)?L.set(S.subarray(0,L.length-E),E):S.toArray(L,E)}function h(S,L,E,C){let R=S.value,f=L+"_"+E;if(Array.isArray(R)){C[f]===void 0&&(C[f]=[]);let _=C[f],M=!1;for(let A=0;A<R.length;A++)p(R[A],_,A)===!0&&(M=!0);return M}return p(R,C,f)}function p(S,L,E){if(L[E]===void 0)return typeof S=="number"||typeof S=="boolean"?L[E]=S:ArrayBuffer.isView(S)?L[E]=S.slice():L[E]=S.clone(),!0;{let C=L[E];if(typeof S=="number"||typeof S=="boolean"){if(C!==S)return L[E]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(C.equals(S)===!1)return C.copy(S),!0}}return!1}function m(S){let L=S.uniforms,E=0,C=16;for(let f=0,_=L.length;f<_;f++){let M=Array.isArray(L[f])?L[f]:[L[f]];for(let A=0,D=M.length;A<D;A++){let B=M[A],I=Array.isArray(B.value)?B.value:[B.value],U=Array.isArray(L[f])||Array.isArray(B.value),V=E;for(let F=0,W=I.length;F<W;F++){let G=I[F],Z=b(G,U),Se=E%C,be=Se%Z.boundary,qe=Se+be;E+=be,qe!==0&&C-qe<Z.storage&&(E+=C-qe),F===0&&(V=E),E+=Z.storage}let O=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new O((E-V)/Float32Array.BYTES_PER_ELEMENT),B.__offset=V}}let R=E%C;return R>0&&(E+=C-R),S.__size=E,S.__cache={},this}function b(S,L){let E={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(E.boundary=4,E.storage=4):S.isVector2?(E.boundary=8,E.storage=8):S.isVector3||S.isColor?(E.boundary=16,E.storage=12):S.isVector4?(E.boundary=16,E.storage=16):S.isMatrix3?(E.boundary=16,E.storage=48):S.isMatrix4?(E.boundary=16,E.storage=64):S.isTexture?wt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(E.boundary=16,E.storage=S.byteLength):wt("WebGLRenderer: Unsupported uniform value type.",S),L===!0&&(E.boundary=16,E.storage=Math.ceil(E.storage/16)*16),E}function g(S){let L=S.target;L.removeEventListener("dispose",g),n.deleteBuffer(s[L.id]),delete s[L.id],delete r[L.id]}function y(){for(let S in s)n.deleteBuffer(s[S]);s={},r={}}return{bind:o,update:a,dispose:y}}var Yb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ii=null;function $b(){return Ii===null&&(Ii=new ko(Yb,16,16,xs,li),Ii.name="DFG_LUT",Ii.minFilter=bn,Ii.magFilter=bn,Ii.wrapS=xi,Ii.wrapT=xi,Ii.generateMipmaps=!1,Ii.needsUpdate=!0),Ii}var Yl=class{constructor(e={}){let{canvas:t=hm(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:p=Pn}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=o;let b=p,g=new Set([cl,al,ol]),y=new Set([Pn,ci,Ur,Bs,il,sl]),S=new Uint32Array(4),L=new Int32Array(4),E={textures:[],min:[],max:[],resolution:[],intensity:[]},C=null,R=null,f=[],_=[],M=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ci,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,D=!1,B=null,I=null,U=null,V=null;this._outputColorSpace=Sn;let O=0,F=0,W=null,G=-1,Z=null,Se=new qt,be=new qt,qe=null,he=new Ct(0),oe=0,Ae=t.width,Te=t.height,Ce=1,Ve=null,te=null,ae=new qt(0,0,Ae,Te),xe=new qt(0,0,Ae,Te),re=!1,ce=new ds,ze=new Fc,Y=!1,ye=!1,ue=new Bt,Ee=new fe,ct=new qt,Ne={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},lt=!1;function ut(){return W===null?Ce:1}let q=i;function Mt(P,K){return t.getContext(P,K)}let rt,ot,ee,N,J,pe,T,x,H,ie,se,we,De,me,ve,Pe,Ge,z,le,Me,Re,Ie,Fe;try{let P={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",$,!1),t.addEventListener("webglcontextrestored",X,!1),t.addEventListener("webglcontextcreationerror",j,!1),q===null){let K="webgl2";if(q=Mt(K,P),q===null)throw Mt(K)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}et()}catch(P){throw t.removeEventListener("webglcontextlost",$,!1),t.removeEventListener("webglcontextrestored",X,!1),t.removeEventListener("webglcontextcreationerror",j,!1),xt("WebGLRenderer: "+P.message),P}function et(){rt=new rM(q),rt.init(),Re=new Vb(q,rt),ot=new $S(q,rt,e,Re),ee=new kb(q,rt),ot.reversedDepthBuffer&&h&&ee.buffers.depth.setReversed(!0),I=q.createFramebuffer(),U=q.createFramebuffer(),V=q.createFramebuffer(),N=new cM(q),J=new Ab,pe=new zb(q,rt,ee,J,ot,Re,N),T=new sM(A),x=new av(q),Ie=new qS(q,x),H=new oM(q,x,N,Ie),ie=new uM(q,H,x,Ie,N),z=new lM(q,ot,pe),ve=new JS(J),se=new wb(A,T,rt,ot,Ie,ve),we=new Xb(A,J),De=new Eb,me=new Db(rt),Ge=new XS(A,T,ee,ie,m,c),Pe=new Bb(A,ie,ot),Fe=new qb(q,N,ot,ee),le=new YS(q,rt,N),Me=new aM(q,rt,N),N.programs=se.programs,A.capabilities=ot,A.extensions=rt,A.properties=J,A.renderLists=De,A.shadowMap=Pe,A.state=ee,A.info=N}b!==Pn&&(M=new fM(b,t.width,t.height,a,s,r));let v=new vf(A,q);this.xr=v,this.getContext=function(){return q},this.getContextAttributes=function(){return q.getContextAttributes()},this.forceContextLoss=function(){let P=rt.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){let P=rt.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return Ce},this.setPixelRatio=function(P){P===void 0||P===Ce||(Ce=P,this.setSize(Ae,Te,!1))},this.getSize=function(P){return P.set(Ae,Te)},this.setSize=function(P,K,_e=!0){if(v.isPresenting){wt("WebGLRenderer: Can't change size while VR device is presenting.");return}Ae=P,Te=K,t.width=Math.floor(P*Ce),t.height=Math.floor(K*Ce),_e===!0&&(t.style.width=P+"px",t.style.height=K+"px"),M!==null&&M.setSize(t.width,t.height),this.setViewport(0,0,P,K)},this.getDrawingBufferSize=function(P){return P.set(Ae*Ce,Te*Ce).floor()},this.setDrawingBufferSize=function(P,K,_e){Ae=P,Te=K,Ce=_e,t.width=Math.floor(P*_e),t.height=Math.floor(K*_e),M!==null&&M.setSize(t.width,t.height),this.setViewport(0,0,P,K)},this.setEffects=function(P){if(b===Pn){xt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(P){for(let K=0;K<P.length;K++)if(P[K].isOutputPass===!0){wt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}M.setEffects(P||[])},this.getCurrentViewport=function(P){return P.copy(Se)},this.getViewport=function(P){return P.copy(ae)},this.setViewport=function(P,K,_e,ne){P.isVector4?ae.set(P.x,P.y,P.z,P.w):ae.set(P,K,_e,ne),ee.viewport(Se.copy(ae).multiplyScalar(ut()).round())},this.getScissor=function(P){return P.copy(xe)},this.setScissor=function(P,K,_e,ne){P.isVector4?xe.set(P.x,P.y,P.z,P.w):xe.set(P,K,_e,ne),ee.scissor(be.copy(xe).multiplyScalar(ut()).round())},this.getScissorTest=function(){return re},this.setScissorTest=function(P){ee.setScissorTest(re=P)},this.setOpaqueSort=function(P){Ve=P},this.setTransparentSort=function(P){te=P},this.getClearColor=function(P){return P.copy(Ge.getClearColor())},this.setClearColor=function(){Ge.setClearColor(...arguments)},this.getClearAlpha=function(){return Ge.getClearAlpha()},this.setClearAlpha=function(){Ge.setClearAlpha(...arguments)},this.clear=function(P=!0,K=!0,_e=!0){let ne=0;if(P){let de=!1;if(W!==null){let He=W.texture.format;de=g.has(He)}if(de){let He=W.texture.type,je=y.has(He),Xe=Ge.getClearColor(),Ke=Ge.getClearAlpha(),ft=Xe.r,yt=Xe.g,Rt=Xe.b;je?(S[0]=ft,S[1]=yt,S[2]=Rt,S[3]=Ke,q.clearBufferuiv(q.COLOR,0,S)):(L[0]=ft,L[1]=yt,L[2]=Rt,L[3]=Ke,q.clearBufferiv(q.COLOR,0,L))}else ne|=q.COLOR_BUFFER_BIT}K&&(ne|=q.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),_e&&(ne|=q.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),ne!==0&&q.clear(ne)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(P){P.setRenderer(this),B=P},this.dispose=function(){t.removeEventListener("webglcontextlost",$,!1),t.removeEventListener("webglcontextrestored",X,!1),t.removeEventListener("webglcontextcreationerror",j,!1),M!==null&&M.dispose(),Ge.dispose(),De.dispose(),me.dispose(),pe.dispose(),J.dispose(),T.dispose(),ie.dispose(),H.dispose(),Ie.dispose(),Fe.dispose(),se.dispose(),v.dispose(),v.removeEventListener("sessionstart",We),v.removeEventListener("sessionend",it),ke.stop()};function $(P){P.preventDefault(),Po("WebGLRenderer: Context Lost."),D=!0}function X(){Po("WebGLRenderer: Context Restored."),D=!1;let P=N.autoReset,K=Pe.enabled,_e=Pe.autoUpdate,ne=Pe.needsUpdate,de=Pe.type;et(),N.autoReset=P,Pe.enabled=K,Pe.autoUpdate=_e,Pe.needsUpdate=ne,Pe.type=de}function j(P){xt("WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function ge(P){let K=P.target;K.removeEventListener("dispose",ge),Le(K)}function Le(P){Be(P),J.remove(P)}function Be(P){let K=J.get(P).programs;K!==void 0&&(K.forEach(function(_e){se.releaseProgram(_e)}),(P.isShaderMaterial||P.isNodeMaterial)&&se.releaseShaderCache(P))}this.renderBufferDirect=function(P,K,_e,ne,de,He){K===null&&(K=Ne);let je=de.isMesh&&de.matrixWorld.determinantAffine()<0,Xe=Qs(P,K,_e,ne,de);ee.setMaterial(ne,je);let Ke=_e.index,ft=1;if(ne.wireframe===!0){if(Ke=H.getWireframeAttribute(_e),Ke===void 0)return;ft=2}let yt=_e.drawRange,Rt=_e.attributes.position,ht=yt.start*ft,_t=(yt.start+yt.count)*ft;He!==null&&(ht=Math.max(ht,He.start*ft),_t=Math.min(_t,(He.start+He.count)*ft)),Ke!==null?(ht=Math.max(ht,0),_t=Math.min(_t,Ke.count)):Rt!=null&&(ht=Math.max(ht,0),_t=Math.min(_t,Rt.count));let Xt=_t-ht;if(Xt<0||Xt===1/0)return;Ie.setup(de,ne,Xe,_e,Ke);let Gt,Ft=le;if(Ke!==null&&(Gt=x.get(Ke),Ft=Me,Ft.setIndex(Gt)),de.isMesh)ne.wireframe===!0?(ee.setLineWidth(ne.wireframeLinewidth*ut()),Ft.setMode(q.LINES)):Ft.setMode(q.TRIANGLES);else if(de.isLine){let tn=ne.linewidth;tn===void 0&&(tn=1),ee.setLineWidth(tn*ut()),de.isLineSegments?Ft.setMode(q.LINES):de.isLineLoop?Ft.setMode(q.LINE_LOOP):Ft.setMode(q.LINE_STRIP)}else de.isPoints?Ft.setMode(q.POINTS):de.isSprite&&Ft.setMode(q.TRIANGLES);if(de.isBatchedMesh)if(rt.get("WEBGL_multi_draw"))Ft.renderMultiDraw(de._multiDrawStarts,de._multiDrawCounts,de._multiDrawCount);else{let tn=de._multiDrawStarts,at=de._multiDrawCounts,ln=de._multiDrawCount,w=Ke?x.get(Ke).bytesPerElement:1,k=J.get(ne).currentProgram.getUniforms();for(let Q=0;Q<ln;Q++)k.setValue(q,"_gl_DrawID",Q),Ft.render(tn[Q]/w,at[Q])}else if(de.isInstancedMesh)Ft.renderInstances(ht,Xt,de.count);else if(_e.isInstancedBufferGeometry){let tn=_e._maxInstanceCount!==void 0?_e._maxInstanceCount:1/0,at=Math.min(_e.instanceCount,tn);Ft.renderInstances(ht,Xt,at)}else Ft.render(ht,Xt)};function $e(P,K,_e,ne){B!==null&&P.isNodeMaterial&&B.setObject(ne,P),Y===!0&&ve.setState(P,_e,!1),P.transparent===!0&&P.side===Ri&&P.forceSinglePass===!1?(P.side=En,P.needsUpdate=!0,kt(P,K,ne),P.side=_s,P.needsUpdate=!0,kt(P,K,ne),P.side=Ri):kt(P,K,ne)}this.compile=function(P,K,_e=null){_e===null&&(_e=P),B!==null&&B.renderStart(P,K,_e),R=me.get(_e),R.init(K),_.push(R),_e.traverseVisible(function(de){de.isLight&&de.layers.test(K.layers)&&(R.pushLight(de),de.castShadow&&R.pushShadow(de))}),P!==_e&&P.traverseVisible(function(de){de.isLight&&de.layers.test(K.layers)&&(R.pushLight(de),de.castShadow&&R.pushShadow(de))}),R.setupLights(),B!==null&&B.updateLights(R.state.lightsArray),ye=this.localClippingEnabled,Y=ve.init(this.clippingPlanes,ye),Y===!0&&ve.setGlobalState(this.clippingPlanes,K),B!==null&&Pe.render(R.state.shadowsArray,_e,K);let ne=new Set;return P.traverse(function(de){if(!(de.isMesh||de.isPoints||de.isLine||de.isSprite))return;let He=de.material;if(He)if(Array.isArray(He))for(let je=0;je<He.length;je++){let Xe=He[je];$e(Xe,_e,K,de),ne.add(Xe)}else $e(He,_e,K,de),ne.add(He)}),R=_.pop(),B!==null&&B.renderEnd(),ne},this.compileAsync=function(P,K,_e=null){let ne=this.compile(P,K,_e);return new Promise(de=>{function He(){if(ne.forEach(function(je){let Ke=J.get(je).currentProgram;(Ke===void 0||Ke.isReady())&&ne.delete(je)}),ne.size===0){de(P);return}setTimeout(He,10)}rt.get("KHR_parallel_shader_compile")!==null?He():setTimeout(He,10)})};let Ye=null;function Je(P){Ye&&Ye(P)}function We(){ke.stop()}function it(){ke.start()}let ke=new Hm;ke.setAnimationLoop(Je),typeof self<"u"&&ke.setContext(self),this.setAnimationLoop=function(P){Ye=P,v.setAnimationLoop(P),P===null?ke.stop():ke.start()},v.addEventListener("sessionstart",We),v.addEventListener("sessionend",it),this.render=function(P,K){if(K!==void 0&&K.isCamera!==!0){xt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;B!==null&&B.renderStart(P,K);let _e=v.enabled===!0&&v.isPresenting===!0,ne=M!==null&&(W===null||_e)&&M.begin(A,W);if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),K.parent===null&&K.matrixWorldAutoUpdate===!0&&K.updateMatrixWorld(),v.enabled===!0&&v.isPresenting===!0&&(M===null||M.isCompositing()===!1)&&(v.cameraAutoUpdate===!0&&v.updateCamera(K),K=v.getCamera()),P.isScene===!0&&P.onBeforeRender(A,P,K,W),R=me.get(P,_.length),R.init(K),R.state.textureUnits=pe.getTextureUnits(),_.push(R),ue.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),K.isArrayCamera?ze.setFromArrayCamera(K):ce.setFromProjectionMatrix(ue,$n,K.reversedDepth),ye=this.localClippingEnabled,Y=ve.init(this.clippingPlanes,ye),C=De.get(P,f.length),C.init(),f.push(C),this.info.render.frame++,v.enabled===!0&&v.isPresenting===!0){let je=A.xr.getDepthSensingMesh();je!==null&&Tt(je,K,-1/0,A.sortObjects)}Tt(P,K,0,A.sortObjects),C.finish(),B!==null&&B.updateLights(R.state.lightsArray),A.sortObjects===!0&&C.sort(Ve,te),lt=v.enabled===!1||v.isPresenting===!1||v.hasDepthSensing()===!1,lt&&Ge.addToRenderList(C,P),this.info.autoReset===!0&&this.info.reset(),Y===!0&&ve.beginShadows();let de=R.state.shadowsArray;if(Pe.render(de,P,K),Y===!0&&ve.endShadows(),(ne&&M.hasRenderPass())===!1){let je=C.opaque,Xe=C.transmissive;if(R.setupLights(),K.isArrayCamera){let Ke=K.cameras;if(Xe.length>0)for(let ft=0,yt=Ke.length;ft<yt;ft++){let Rt=Ke[ft];mt(je,Xe,P,Rt)}lt&&Ge.render(P);for(let ft=0,yt=Ke.length;ft<yt;ft++){let Rt=Ke[ft];gt(C,P,Rt,Rt.viewport)}}else Xe.length>0&&mt(je,Xe,P,K),lt&&Ge.render(P),gt(C,P,K)}W!==null&&F===0&&(pe.updateMultisampleRenderTarget(W),pe.updateRenderTargetMipmap(W)),ne&&M.end(A),P.isScene===!0&&P.onAfterRender(A,P,K),Ie.resetDefaultState(),G=-1,Z=null,_.pop(),_.length>0?(R=_[_.length-1],pe.setTextureUnits(R.state.textureUnits),Y===!0&&ve.setGlobalState(A.clippingPlanes,R.state.camera)):R=null,f.pop(),f.length>0?C=f[f.length-1]:C=null,B!==null&&B.renderEnd()};function Tt(P,K,_e,ne){if(P.visible===!1)return;if(P.layers.test(K.layers)){if(P.isGroup)_e=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(K);else if(P.isLight)R.pushLight(P),P.castShadow&&R.pushShadow(P);else if(P.isSprite){let je=K.isArrayCamera?ze:ce;if(!P.frustumCulled||P.intersectsFrustum(je)){ne&&ct.setFromMatrixPosition(P.matrixWorld).applyMatrix4(ue);let Xe=ie.update(P),Ke=P.material;Ke.visible&&C.push(P,Xe,Ke,_e,ct.z,null,K)}}else if(P.isMesh||P.isLine||P.isPoints){let je=K.isArrayCamera?ze:ce;if(!P.frustumCulled||P.intersectsFrustum(je)){let Xe=ie.update(P),Ke=P.material;if(ne&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),ct.copy(P.boundingSphere.center)):(Xe.boundingSphere===null&&Xe.computeBoundingSphere(),ct.copy(Xe.boundingSphere.center)),ct.applyMatrix4(P.matrixWorld).applyMatrix4(ue)),Array.isArray(Ke)){let ft=Xe.groups;for(let yt=0,Rt=ft.length;yt<Rt;yt++){let ht=ft[yt],_t=Ke[ht.materialIndex];_t&&_t.visible&&C.push(P,Xe,_t,_e,ct.z,ht,K)}}else Ke.visible&&C.push(P,Xe,Ke,_e,ct.z,null,K)}}}let He=P.children;for(let je=0,Xe=He.length;je<Xe;je++)Tt(He[je],K,_e,ne)}function gt(P,K,_e,ne){let{opaque:de,transmissive:He,transparent:je}=P;R.setupLightsView(_e),Y===!0&&ve.setGlobalState(A.clippingPlanes,_e),ne&&ee.viewport(Se.copy(ne)),de.length>0&&bt(de,K,_e),He.length>0&&bt(He,K,_e),je.length>0&&bt(je,K,_e),ee.buffers.depth.setTest(!0),ee.buffers.depth.setMask(!0),ee.buffers.color.setMask(!0),ee.setPolygonOffset(!1)}function mt(P,K,_e,ne){if((_e.isScene===!0?_e.overrideMaterial:null)!==null)return;if(R.state.transmissionRenderTarget[ne.id]===void 0){let ht=rt.has("EXT_color_buffer_half_float")||rt.has("EXT_color_buffer_float");R.state.transmissionRenderTarget[ne.id]=new Fn(1,1,{generateMipmaps:!0,type:ht?li:Pn,minFilter:Os,samples:Math.max(4,ot.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Nt.workingColorSpace})}let He=R.state.transmissionRenderTarget[ne.id],je=ne.viewport||Se;He.setSize(je.z*A.transmissionResolutionScale,je.w*A.transmissionResolutionScale);let Xe=A.getRenderTarget(),Ke=A.getActiveCubeFace(),ft=A.getActiveMipmapLevel();A.setRenderTarget(He),A.getClearColor(he),oe=A.getClearAlpha(),oe<1&&A.setClearColor(16777215,.5),A.clear(),lt&&Ge.render(_e);let yt=A.toneMapping;A.toneMapping=Ci;let Rt=ne.viewport;if(ne.viewport!==void 0&&(ne.viewport=void 0),R.setupLightsView(ne),Y===!0&&ve.setGlobalState(A.clippingPlanes,ne),bt(P,_e,ne),pe.updateMultisampleRenderTarget(He),pe.updateRenderTargetMipmap(He),rt.has("WEBGL_multisampled_render_to_texture")===!1){let ht=!1;for(let _t=0,Xt=K.length;_t<Xt;_t++){let Gt=K[_t],{object:Ft,geometry:tn,material:at,group:ln}=Gt;if(at.side===Ri&&Ft.layers.test(ne.layers)){let w=at.side;at.side=En,at.needsUpdate=!0,dt(Ft,_e,ne,tn,at,ln),at.side=w,at.needsUpdate=!0,ht=!0}}ht===!0&&(pe.updateMultisampleRenderTarget(He),pe.updateRenderTargetMipmap(He))}A.setRenderTarget(Xe,Ke,ft),A.setClearColor(he,oe),Rt!==void 0&&(ne.viewport=Rt),A.toneMapping=yt}function bt(P,K,_e){let ne=K.isScene===!0?K.overrideMaterial:null;for(let de=0,He=P.length;de<He;de++){let je=P[de],{object:Xe,geometry:Ke,group:ft}=je,yt=je.material;yt.allowOverride===!0&&ne!==null&&(yt=ne),Xe.layers.test(_e.layers)&&dt(Xe,K,_e,Ke,yt,ft)}}function dt(P,K,_e,ne,de,He){B!==null&&de.isNodeMaterial&&B.setObject(P,de),P.onBeforeRender(A,K,_e,ne,de,He),P.modelViewMatrix.multiplyMatrices(_e.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),de.onBeforeRender(A,K,_e,ne,P,He),de.transparent===!0&&de.side===Ri&&de.forceSinglePass===!1?(de.side=En,de.needsUpdate=!0,A.renderBufferDirect(_e,K,ne,de,P,He),de.side=_s,de.needsUpdate=!0,A.renderBufferDirect(_e,K,ne,de,P,He),de.side=Ri):A.renderBufferDirect(_e,K,ne,de,P,He),P.onAfterRender(A,K,_e,ne,de,He)}function Et(P){let K=0;for(let _e of P)_e.texture!==null&&K++;return K}function kt(P,K,_e){K.isScene!==!0&&(K=Ne);let ne=J.get(P),de=R.state.lights,He=R.state.shadowsArray,je=de.state.version,Xe=se.getParameters(P,de.state,He,K,_e,R.state.lightProbeGridArray),Ke=se.getProgramCacheKey(Xe),ft=ne.programs;ne.environment=P.isMeshStandardMaterial||P.isMeshLambertMaterial||P.isMeshPhongMaterial?K.environment:null,ne.fog=K.fog;let yt=P.isMeshStandardMaterial||P.isMeshLambertMaterial&&!P.envMap||P.isMeshPhongMaterial&&!P.envMap;ne.envMap=T.get(P.envMap||ne.environment,yt),ne.envMapRotation=ne.environment!==null&&P.envMap===null?K.environmentRotation:P.envMapRotation,ft===void 0&&(P.addEventListener("dispose",ge),ft=new Map,ne.programs=ft,ne.programVariants=new Map);let Rt=ft.get(Ke);if(Rt!==void 0){if(ne.currentProgram===Rt&&ne.lightsStateVersion===je)return ii(P,Xe),Rt}else Xe.uniforms=se.getUniforms(P),B!==null&&P.isNodeMaterial&&B.build(P,_e,Xe),P.onBeforeCompile(Xe,A),Rt=se.acquireProgram(Xe,Ke),ft.set(Ke,Rt),ne.uniforms=Xe.uniforms;let ht=ne.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(ht.clippingPlanes=ve.uniform),ii(P,Xe),ne.needsLights=gi(P),ne.lightsStateVersion=je,ne.needsLights&&(ht.ambientLightColor.value=de.state.ambient,ht.sunLights.value=de.state.sun,ht.sunLightShadows.value=de.state.sunShadow,ht.directionalLights.value=de.state.directional,ht.directionalLightShadows.value=de.state.directionalShadow,ht.spotLights.value=de.state.spot,ht.spotLightShadows.value=de.state.spotShadow,ht.rectAreaLights.value=de.state.rectArea,ht.ltc_1.value=de.state.rectAreaLTC1,ht.ltc_2.value=de.state.rectAreaLTC2,ht.pointLights.value=de.state.point,ht.pointLightShadows.value=de.state.pointShadow,ht.hemisphereLights.value=de.state.hemi,ht.sunShadowMatrix.value=de.state.sunShadowMatrix,ht.sunShadowCascade.value=de.state.sunShadowCascade,ht.directionalShadowMatrix.value=de.state.directionalShadowMatrix,ht.spotLightMatrix.value=de.state.spotLightMatrix,ht.spotLightMap.value=de.state.spotLightMap,ht.pointShadowMatrix.value=de.state.pointShadowMatrix),ne.numLightProbeGrids=Et(R.state.lightProbeGridArray),ne.currentProgram=Rt,ne.uniformsList=null,Rt}function rn(P,K,_e,ne,de){let He=J.get(P),je=He.currentProgram.id+","+ne+","+de,Xe=He.programVariants.get(je);return Xe===void 0?(Xe=kt(P,K,_e),He.programVariants.set(je,Xe)):(He.currentProgram=Xe,He.uniformsList=null,He.outputColorSpace=ne,He.toneMapping=de),Xe}function Yt(P){if(P.uniformsList===null){let K=P.currentProgram.getUniforms();P.uniformsList=Fr.seqWithValue(K.seq,P.uniforms)}return P.uniformsList}function ii(P,K){let _e=J.get(P);_e.outputColorSpace=K.outputColorSpace,_e.batching=K.batching,_e.batchingColor=K.batchingColor,_e.instancing=K.instancing,_e.instancingColor=K.instancingColor,_e.instancingMorph=K.instancingMorph,_e.skinning=K.skinning,_e.morphTargets=K.morphTargets,_e.morphNormals=K.morphNormals,_e.morphColors=K.morphColors,_e.morphTargetsCount=K.morphTargetsCount,_e.numClippingPlanes=K.numClippingPlanes,_e.numIntersection=K.numClipIntersection,_e.vertexAlphas=K.vertexAlphas,_e.vertexTangents=K.vertexTangents,_e.toneMapping=K.toneMapping}function Qs(P,K,_e,ne,de){K.isScene!==!0&&(K=Ne),pe.resetTextureUnits();let He=K.fog,je=ne.isMeshStandardMaterial||ne.isMeshLambertMaterial||ne.isMeshPhongMaterial?K.environment:null,Xe=W===null?A.outputColorSpace:W.isXRRenderTarget===!0?W.texture.colorSpace:Nt.workingColorSpace,Ke=ne.isMeshStandardMaterial||ne.isMeshLambertMaterial&&!ne.envMap||ne.isMeshPhongMaterial&&!ne.envMap,ft=T.get(ne.envMap||je,Ke),yt=ne.vertexColors===!0&&!!_e.attributes.color&&_e.attributes.color.itemSize===4,Rt=!!_e.attributes.tangent&&(!!ne.normalMap||ne.anisotropy>0),ht=!!_e.morphAttributes.position,_t=!!_e.morphAttributes.normal,Xt=!!_e.morphAttributes.color,Gt=Ci;ne.toneMapped&&(W===null||W.isXRRenderTarget===!0)&&(Gt=A.toneMapping);let Ft=_e.morphAttributes.position||_e.morphAttributes.normal||_e.morphAttributes.color,tn=Ft!==void 0?Ft.length:0,at=J.get(ne),ln=R.state.lights;if(Y===!0&&(ye===!0||P!==Z)){let zt=P===Z&&ne.id===G;ve.setState(ne,P,zt)}let w=!1,k=!1;ne.version===at.__version?at.needsLights&&at.lightsStateVersion!==ln.state.version||de.isBatchedMesh&&at.batching===!1||!de.isBatchedMesh&&at.batching===!0||de.isBatchedMesh&&at.batchingColor===!0&&de._colorsTexture===null||de.isBatchedMesh&&at.batchingColor===!1&&de._colorsTexture!==null||de.isInstancedMesh&&at.instancing===!1||!de.isInstancedMesh&&at.instancing===!0||de.isSkinnedMesh&&at.skinning===!1||!de.isSkinnedMesh&&at.skinning===!0||de.isInstancedMesh&&at.instancingColor===!0&&de.instanceColor===null||de.isInstancedMesh&&at.instancingColor===!1&&de.instanceColor!==null||de.isInstancedMesh&&at.instancingMorph===!0&&de.morphTexture===null||de.isInstancedMesh&&at.instancingMorph===!1&&de.morphTexture!==null||at.envMap!==ft||ne.fog===!0&&at.fog!==He||at.numClippingPlanes!==void 0&&(at.numClippingPlanes!==ve.numPlanes||at.numIntersection!==ve.numIntersection)||at.vertexAlphas!==yt||at.vertexTangents!==Rt||at.morphTargets!==ht||at.morphNormals!==_t||at.morphColors!==Xt||at.morphTargetsCount!==tn||at.numLightProbeGrids!==Et(R.state.lightProbeGridArray)?w=!0:(at.outputColorSpace!==Xe||at.toneMapping!==Gt)&&(k=!0):(w=!0,at.__version=ne.version);let Q=at.currentProgram;(w===!0||k===!0)&&(Q=k===!0?rn(ne,K,de,Xe,Gt):kt(ne,K,de),B&&ne.isNodeMaterial&&B.onUpdateProgram(ne,Q,at));let Ue=!1,Ze=!1,st=!1,nt=Q.getUniforms(),Lt=at.uniforms;if(ee.useProgram(Q.program)&&(Ue=!0,Ze=!0,st=!0),ne.id!==G&&(G=ne.id,Ze=!0),Ue||Z!==P){ee.buffers.depth.getReversed()&&P.reversedDepth!==!0&&(P._reversedDepth=!0,P.updateProjectionMatrix()),nt.setValue(q,"projectionMatrix",P.projectionMatrix),nt.setValue(q,"viewMatrix",P.matrixWorldInverse);let jt=nt.map.cameraPosition;jt!==void 0&&jt.setValue(q,Ee.setFromMatrixPosition(P.matrixWorld)),ot.logarithmicDepthBuffer&&nt.setValue(q,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(ne.isMeshPhongMaterial||ne.isMeshToonMaterial||ne.isMeshLambertMaterial||ne.isMeshBasicMaterial||ne.isMeshStandardMaterial||ne.isShaderMaterial)&&nt.setValue(q,"isOrthographic",P.isOrthographicCamera===!0),Z!==P&&(Z=P,Ze=!0,st=!0)}if(at.needsLights&&(ln.state.sunShadowMap.length>0&&nt.setValue(q,"sunShadowMap",ln.state.sunShadowMap,pe),ln.state.directionalShadowMap.length>0&&nt.setValue(q,"directionalShadowMap",ln.state.directionalShadowMap,pe),ln.state.spotShadowMap.length>0&&nt.setValue(q,"spotShadowMap",ln.state.spotShadowMap,pe),ln.state.pointShadowMap.length>0&&nt.setValue(q,"pointShadowMap",ln.state.pointShadowMap,pe)),de.isSkinnedMesh){nt.setOptional(q,de,"bindMatrix"),nt.setOptional(q,de,"bindMatrixInverse");let zt=de.skeleton;zt&&(zt.boneTexture===null&&zt.computeBoneTexture(),nt.setValue(q,"boneTexture",zt.boneTexture,pe))}de.isBatchedMesh&&(nt.setOptional(q,de,"batchingTexture"),nt.setValue(q,"batchingTexture",de._matricesTexture,pe),nt.setOptional(q,de,"batchingIdTexture"),nt.setValue(q,"batchingIdTexture",de._indirectTexture,pe),nt.setOptional(q,de,"batchingColorTexture"),de._colorsTexture!==null&&nt.setValue(q,"batchingColorTexture",de._colorsTexture,pe));let en=_e.morphAttributes;if((en.position!==void 0||en.normal!==void 0||en.color!==void 0)&&z.update(de,_e,Q),(Ze||at.receiveShadow!==de.receiveShadow)&&(at.receiveShadow=de.receiveShadow,nt.setValue(q,"receiveShadow",de.receiveShadow)),(ne.isMeshStandardMaterial||ne.isMeshLambertMaterial||ne.isMeshPhongMaterial)&&ne.envMap===null&&K.environment!==null&&(Lt.envMapIntensity.value=K.environmentIntensity),Lt.dfgLUT!==void 0&&(Lt.dfgLUT.value=$b()),Ze){if(nt.setValue(q,"toneMappingExposure",A.toneMappingExposure),at.needsLights&&Cs(Lt,st),He&&ne.fog===!0&&we.refreshFogUniforms(Lt,He),we.refreshMaterialUniforms(Lt,ne,Ce,Te,R.state.transmissionRenderTarget[P.id]),at.needsLights&&at.numLightProbeGrids>0){let zt=E,jt=0;for(let vn of R.state.lightProbeGridArray)vn.texture!==null&&(zt.textures[jt]=vn.texture,zt.min[jt]=vn.boundingBox.min,zt.max[jt]=vn.boundingBox.max,zt.resolution[jt]=vn.resolution,zt.intensity[jt]=vn.intensity,jt++);for(let vn in zt)zt[vn].length=jt;Lt.probesSH.value=zt.textures,Lt.probesMin.value=zt.min,Lt.probesMax.value=zt.max,Lt.probesResolution.value=zt.resolution,Lt.probesIntensity.value=zt.intensity}Fr.upload(q,Yt(at),Lt,pe)}if(ne.isShaderMaterial&&ne.uniformsNeedUpdate===!0&&(Fr.upload(q,Yt(at),Lt,pe),ne.uniformsNeedUpdate=!1),ne.isSpriteMaterial&&nt.setValue(q,"center",de.center),nt.setValue(q,"modelViewMatrix",de.modelViewMatrix),nt.setValue(q,"normalMatrix",de.normalMatrix),nt.setValue(q,"modelMatrix",de.matrixWorld),ne.uniformsGroups!==void 0){let zt=ne.uniformsGroups;for(let jt=0,vn=zt.length;jt<vn;jt++){let fo=zt[jt];Fe.update(fo,Q),Fe.bind(fo,Q)}}return Q}function Cs(P,K){P.ambientLightColor.needsUpdate=K,P.sunLights.needsUpdate=K,P.sunLightShadows.needsUpdate=K,P.directionalLights.needsUpdate=K,P.directionalLightShadows.needsUpdate=K,P.pointLights.needsUpdate=K,P.pointLightShadows.needsUpdate=K,P.spotLights.needsUpdate=K,P.spotLightShadows.needsUpdate=K,P.rectAreaLights.needsUpdate=K,P.hemisphereLights.needsUpdate=K}function gi(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return O},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return W},this.setRenderTargetTextures=function(P,K,_e){let ne=J.get(P);ne.__autoAllocateDepthBuffer=P.resolveDepthBuffer===!1,ne.__autoAllocateDepthBuffer===!1&&(ne.__useRenderToTexture=!1),J.get(P.texture).__webglTexture=K,J.get(P.depthTexture).__webglTexture=ne.__autoAllocateDepthBuffer?void 0:_e,ne.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(P,K){let _e=J.get(P);_e.__webglFramebuffer=K,_e.__useDefaultFramebuffer=K===void 0},this.setRenderTarget=function(P,K=0,_e=0){W=P,O=K,F=_e;let ne=null,de=!1,He=!1;if(P){let Xe=J.get(P);if(Xe.__useDefaultFramebuffer!==void 0){ee.bindFramebuffer(q.FRAMEBUFFER,Xe.__webglFramebuffer),Se.copy(P.viewport),be.copy(P.scissor),qe=P.scissorTest,ee.viewport(Se),ee.scissor(be),ee.setScissorTest(qe),G=-1;return}else if(Xe.__webglFramebuffer===void 0)pe.setupRenderTarget(P);else if(Xe.__hasExternalTextures)pe.rebindTextures(P,J.get(P.texture).__webglTexture,J.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){let yt=P.depthTexture;if(Xe.__boundDepthTexture!==yt){if(yt!==null&&J.has(yt)&&(P.width!==yt.image.width||P.height!==yt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");pe.setupDepthRenderbuffer(P)}}let Ke=P.texture;(Ke.isData3DTexture||Ke.isDataArrayTexture||Ke.isCompressedArrayTexture)&&(He=!0);let ft=J.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(ft[K])?ne=ft[K][_e]:ne=ft[K],de=!0):P.samples>0&&pe.useMultisampledRTT(P)===!1?ne=J.get(P).__webglMultisampledFramebuffer:Array.isArray(ft)?ne=ft[_e]:ne=ft,Se.copy(P.viewport),be.copy(P.scissor),qe=P.scissorTest}else Se.copy(ae).multiplyScalar(Ce).round(),be.copy(xe).multiplyScalar(Ce).round(),qe=re;if(_e!==0&&(ne=I),ee.bindFramebuffer(q.FRAMEBUFFER,ne)&&ee.drawBuffers(P,ne),ee.viewport(Se),ee.scissor(be),ee.setScissorTest(qe),de){let Xe=J.get(P.texture);q.framebufferTexture2D(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_CUBE_MAP_POSITIVE_X+K,Xe.__webglTexture,_e)}else if(He){let Xe=K;for(let Ke=0;Ke<P.textures.length;Ke++){let ft=J.get(P.textures[Ke]);q.framebufferTextureLayer(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0+Ke,ft.__webglTexture,_e,Xe)}}else if(P!==null&&_e!==0){let Xe=J.get(P.texture);q.framebufferTexture2D(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,Xe.__webglTexture,_e)}G=-1};function yi(P){let K=J.get(P);return(K.__readFormat!==P.format||K.__readType!==P.type)&&(K.__readFormat=P.format,K.__readType=P.type,K.__formatReadable=ot.textureFormatReadable(P.format),K.__typeReadable=ot.textureTypeReadable(P.type)),K}this.readRenderTargetPixels=function(P,K,_e,ne,de,He,je,Xe=0){if(!(P&&P.isWebGLRenderTarget)){xt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ke=J.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&je!==void 0&&(Ke=Ke[je]),Array.isArray(Ke)&&(Ke=Ke[0]),Ke){let ft=ee.getBoundFramebuffer(q.READ_FRAMEBUFFER);ee.bindFramebuffer(q.READ_FRAMEBUFFER,Ke);try{let yt=P.textures[Xe],Rt=yt.format,ht=yt.type;P.textures.length>1&&q.readBuffer(q.COLOR_ATTACHMENT0+Xe);let _t=yi(yt);if(_t.__formatReadable===!1){xt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(_t.__typeReadable===!1){xt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}K>=0&&K<=P.width-ne&&_e>=0&&_e<=P.height-de&&q.readPixels(K,_e,ne,de,Re.convert(Rt),Re.convert(ht),He)}finally{ee.bindFramebuffer(q.READ_FRAMEBUFFER,ft)}}},this.readRenderTargetPixelsAsync=async function(P,K,_e,ne,de,He,je,Xe=0){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ke=J.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&je!==void 0&&(Ke=Ke[je]),Array.isArray(Ke)&&(Ke=Ke[0]),Ke)if(K>=0&&K<=P.width-ne&&_e>=0&&_e<=P.height-de){let ft=ee.getBoundFramebuffer(q.READ_FRAMEBUFFER);ee.bindFramebuffer(q.READ_FRAMEBUFFER,Ke);let yt=P.textures[Xe],Rt=yt.format,ht=yt.type;P.textures.length>1&&q.readBuffer(q.COLOR_ATTACHMENT0+Xe);let _t=yi(yt);if(_t.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(_t.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Xt=q.createBuffer();q.bindBuffer(q.PIXEL_PACK_BUFFER,Xt),q.bufferData(q.PIXEL_PACK_BUFFER,He.byteLength,q.STREAM_READ),q.readPixels(K,_e,ne,de,Re.convert(Rt),Re.convert(ht),0),q.bindBuffer(q.PIXEL_PACK_BUFFER,null),ee.bindFramebuffer(q.READ_FRAMEBUFFER,ft);let Gt=q.fenceSync(q.SYNC_GPU_COMMANDS_COMPLETE,0);return q.flush(),await dm(q,Gt,4),q.bindBuffer(q.PIXEL_PACK_BUFFER,Xt),q.getBufferSubData(q.PIXEL_PACK_BUFFER,0,He),q.bindBuffer(q.PIXEL_PACK_BUFFER,null),q.deleteBuffer(Xt),q.deleteSync(Gt),He}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(P,K=null,_e=0){let ne=Math.pow(2,-_e),de=Math.floor(P.image.width*ne),He=Math.floor(P.image.height*ne),je=K!==null?K.x:0,Xe=K!==null?K.y:0;pe.setTexture2D(P,0),ee.activeTexture(q.TEXTURE0),q.copyTexSubImage2D(q.TEXTURE_2D,_e,0,0,je,Xe,de,He),ee.unbindTexture()},this.copyTextureToTexture=function(P,K,_e=null,ne=null,de=0,He=0){let je,Xe,Ke,ft,yt,Rt,ht,_t,Xt,Gt=P.isCompressedTexture?P.mipmaps[He]:P.image;if(_e!==null)je=_e.max.x-_e.min.x,Xe=_e.max.y-_e.min.y,Ke=_e.isBox3?_e.max.z-_e.min.z:1,ft=_e.min.x,yt=_e.min.y,Rt=_e.isBox3?_e.min.z:0;else{let nt=Math.pow(2,-de);je=Math.floor(P.width*nt),Xe=Math.floor(P.height*nt),P.isDataArrayTexture?Ke=Gt.depth:P.isData3DTexture?Ke=Math.floor(Gt.depth*nt):Ke=1,ft=0,yt=0,Rt=0}ne!==null?(ht=ne.x,_t=ne.y,Xt=ne.z):(ht=0,_t=0,Xt=0);let Ft=Re.convert(K.format),tn=Re.convert(K.type),at;K.isData3DTexture?(pe.setTexture3D(K,0),at=q.TEXTURE_3D):K.isDataArrayTexture||K.isCompressedArrayTexture?(pe.setTexture2DArray(K,0),at=q.TEXTURE_2D_ARRAY):(pe.setTexture2D(K,0),at=q.TEXTURE_2D),ee.activeTexture(q.TEXTURE0),ee.pixelStorei(q.UNPACK_FLIP_Y_WEBGL,K.flipY),ee.pixelStorei(q.UNPACK_PREMULTIPLY_ALPHA_WEBGL,K.premultiplyAlpha),ee.pixelStorei(q.UNPACK_ALIGNMENT,K.unpackAlignment);let ln=ee.getParameter(q.UNPACK_ROW_LENGTH),w=ee.getParameter(q.UNPACK_IMAGE_HEIGHT),k=ee.getParameter(q.UNPACK_SKIP_PIXELS),Q=ee.getParameter(q.UNPACK_SKIP_ROWS),Ue=ee.getParameter(q.UNPACK_SKIP_IMAGES);ee.pixelStorei(q.UNPACK_ROW_LENGTH,Gt.width),ee.pixelStorei(q.UNPACK_IMAGE_HEIGHT,Gt.height),ee.pixelStorei(q.UNPACK_SKIP_PIXELS,ft),ee.pixelStorei(q.UNPACK_SKIP_ROWS,yt),ee.pixelStorei(q.UNPACK_SKIP_IMAGES,Rt);let Ze=P.isDataArrayTexture||P.isData3DTexture,st=K.isDataArrayTexture||K.isData3DTexture;if(P.isDepthTexture){let nt=J.get(P),Lt=J.get(K),en=J.get(nt.__renderTarget),zt=J.get(Lt.__renderTarget);ee.bindFramebuffer(q.READ_FRAMEBUFFER,en.__webglFramebuffer),ee.bindFramebuffer(q.DRAW_FRAMEBUFFER,zt.__webglFramebuffer);for(let jt=0;jt<Ke;jt++)Ze&&(q.framebufferTextureLayer(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,J.get(P).__webglTexture,de,Rt+jt),q.framebufferTextureLayer(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,J.get(K).__webglTexture,He,Xt+jt)),q.blitFramebuffer(ft,yt,ft+je,yt+Xe,ht,_t,ht+je,_t+Xe,q.DEPTH_BUFFER_BIT,q.NEAREST);ee.bindFramebuffer(q.READ_FRAMEBUFFER,null),ee.bindFramebuffer(q.DRAW_FRAMEBUFFER,null)}else if(de!==0||P.isRenderTargetTexture||J.has(P)){let nt=J.get(P),Lt=J.get(K);ee.bindFramebuffer(q.READ_FRAMEBUFFER,U),ee.bindFramebuffer(q.DRAW_FRAMEBUFFER,V);for(let en=0;en<Ke;en++)Ze?q.framebufferTextureLayer(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,nt.__webglTexture,de,Rt+en):q.framebufferTexture2D(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,nt.__webglTexture,de),st?q.framebufferTextureLayer(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,Lt.__webglTexture,He,Xt+en):q.framebufferTexture2D(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,Lt.__webglTexture,He),de!==0?q.blitFramebuffer(ft,yt,ft+je,yt+Xe,ht,_t,ht+je,_t+Xe,q.COLOR_BUFFER_BIT,q.NEAREST):st?q.copyTexSubImage3D(at,He,ht,_t,Xt+en,ft,yt,je,Xe):q.copyTexSubImage2D(at,He,ht,_t,ft,yt,je,Xe);ee.bindFramebuffer(q.READ_FRAMEBUFFER,null),ee.bindFramebuffer(q.DRAW_FRAMEBUFFER,null)}else st?P.isDataTexture||P.isData3DTexture?q.texSubImage3D(at,He,ht,_t,Xt,je,Xe,Ke,Ft,tn,Gt.data):K.isCompressedArrayTexture?q.compressedTexSubImage3D(at,He,ht,_t,Xt,Gt.width,Gt.height,Ke,Ft,Gt.data):q.texSubImage3D(at,He,ht,_t,Xt,je,Xe,Ke,Ft,tn,Gt):P.isDataTexture?q.texSubImage2D(q.TEXTURE_2D,He,ht,_t,je,Xe,Ft,tn,Gt.data):P.isCompressedTexture?q.compressedTexSubImage2D(q.TEXTURE_2D,He,ht,_t,Gt.width,Gt.height,Ft,Gt.data):q.texSubImage2D(q.TEXTURE_2D,He,ht,_t,je,Xe,Ft,tn,Gt);ee.pixelStorei(q.UNPACK_ROW_LENGTH,ln),ee.pixelStorei(q.UNPACK_IMAGE_HEIGHT,w),ee.pixelStorei(q.UNPACK_SKIP_PIXELS,k),ee.pixelStorei(q.UNPACK_SKIP_ROWS,Q),ee.pixelStorei(q.UNPACK_SKIP_IMAGES,Ue),He===0&&K.generateMipmaps===!0&&K.mipmapsAutoUpdate===!0&&q.generateMipmap(at),ee.unbindTexture()},this.initRenderTarget=function(P){J.get(P).__webglFramebuffer===void 0&&pe.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?pe.setTextureCube(P,0):P.isData3DTexture?pe.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?pe.setTexture2DArray(P,0):pe.setTexture2D(P,0),ee.unbindTexture()},this.resetState=function(){O=0,F=0,W=null,ee.reset(),Ie.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return $n}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Nt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Nt._getUnpackColorSpace()}};var Kb=[14172975,3108824,4171338,15774761,10178512,15761194,3127472,15231654,9067060,15327952,4869987,10275900],pa={x:5.2,z:15};function kr(n,e,t=1,i=1){let s=document.createElement("canvas");s.width=s.height=n,e(s.getContext("2d"),n);let r=new Pr(s);return r.colorSpace=Sn,r.wrapS=r.wrapT=Sr,r.repeat.set(t,i),r}var da=(n,e,t,i)=>{for(let s=0;s<e;s++)for(let r=0;r<e;r++){let o=(Math.random()-.5)*i;n.fillStyle=`rgb(${t.map(a=>a+o|0)})`,n.fillRect(r,s,1,1)}};function eg(n){let e=new Yl({canvas:n,antialias:!1,powerPreference:"high-performance"}),t=new Do;t.background=new Ct(9422056),t.fog=new Lo(9422056,18,46);let i=new Mn(58,.5,.1,80);t.add(new Ko(16777215,9075302,2.2));let s=new Qo(16773324,1.6);s.position.set(6,10,4),t.add(s);let r=(oe,Ae=16777215)=>new Bn({map:oe,color:Ae}),o=(oe,Ae,Te,Ce,Ve,te=t)=>{let ae=new Tn(oe,Ae);return ae.position.set(Te,Ce,Ve),te.add(ae),ae},a=(oe,Ae,Te)=>new ps(oe,Ae,Te),c=kr(32,(oe,Ae)=>{da(oe,Ae,[196,178,150],26),oe.fillStyle="#8d7a62",oe.fillRect(0,0,Ae,1),oe.fillRect(0,0,1,Ae)},8,24),l=kr(32,(oe,Ae)=>da(oe,Ae,[98,160,72],40),14,26),u=kr(32,(oe,Ae)=>{da(oe,Ae,[140,88,46],20),oe.fillStyle="#6d4322";for(let Te=0;Te<Ae;Te+=8)oe.fillRect(0,Te,Ae,1)}),d=kr(32,(oe,Ae)=>{da(oe,Ae,[170,84,62],24),oe.fillStyle="#d8c0a4";for(let Te=0;Te<Ae;Te+=8){oe.fillRect(0,Te,Ae,1);for(let Ce=Te/8%2*8;Ce<Ae;Ce+=16)oe.fillRect(Ce,Te,1,8)}},10,2),h=kr(64,(oe,Ae)=>{da(oe,Ae,[52,104,84],12),oe.fillStyle="#efdca0",oe.fillRect(0,34,Ae,4),oe.fillStyle="#2b2f3a",oe.fillRect(6,10,20,18),oe.fillRect(38,10,20,18),oe.fillStyle="#a8d4e8",oe.fillRect(8,12,16,7),oe.fillRect(40,12,16,7)},5,1);o(a(60,.2,90),r(l),0,-1.1,0),o(a(12,1,34),r(c),0,-.5,0);let p=new Bn({color:15777856});o(a(.3,.04,34),p,-5.6,.02,0);let m=new Bn({color:9080728});for(let oe of[-7.3,-9])o(a(.15,.15,80),m,oe,-.85,0);let b=new Cr(a(3,.1,.4),r(u),60);for(let oe=0;oe<60;oe++)b.setMatrixAt(oe,new Bt().makeTranslation(-8.1,-.98,oe*1.3-39));t.add(b);for(let oe of[-11,2,15])o(a(2.6,2.7,12),r(h),-8.1,.9,oe),o(a(2.4,.3,11.6),new Bn({color:3817292}),-8.1,2.4,oe);o(a(.6,5,34),r(d),6.3,2,0);let g=new Bn({color:3104074});for(let oe of[-14,-7,0,7,14])o(new Yi(.16,.2,4,6),g,4.6,2,oe),o(a(3.4,.16,.3),g,4.6,4,oe);o(a(3.6,.15,34),r(u,14196848),4.7,4.15,0);for(let oe of[-10.5,-3.5,3.5,10.5])o(a(.7,.12,2.4),r(u),5.4,.55,oe),o(a(.12,.7,2.4),r(u),5.75,.95,oe),o(a(.5,.5,.15),m,5.4,.25,oe-.9),o(a(.5,.5,.15),m,5.4,.25,oe+.9);let y=new Cr(new Xo(1.5,4,6),new Bn({color:3963452}),24);for(let oe=0;oe<24;oe++)y.setMatrixAt(oe,new Bt().makeTranslation(-13-oe%3*3,1,oe*3-36));t.add(y);let S=new Yi(.26,.42,.75,7),L=new Ir(.36,1),E=a(.2,.32,.26),C=new Yi(.26,.3,.24,7),R=new Yi(.46,.46,.05,8),f=new Ir(.13,0),_=new Wo(.45,8).rotateX(-Math.PI/2),M=kr(32,(oe,Ae)=>{oe.fillStyle="#f2c79c",oe.fillRect(0,0,Ae,Ae),oe.fillStyle="#241810",oe.fillRect(4,13,3,6),oe.fillRect(11,13,3,6),oe.fillStyle="#a8483c",oe.fillRect(6,22,6,2)}),A=new Bn({color:15910812}),D=new Bn({color:3811874}),B=new fs({color:1839628}),I=new fs({color:0,transparent:!0,opacity:.3});function U(oe,Ae){let Te=document.createElement("canvas");Te.width=32,Te.height=16;let Ce=Te.getContext("2d");Ce.font="bold 14px sans-serif",Ce.textAlign="center",Ce.lineWidth=4,Ce.strokeStyle="#22140c",Ce.strokeText(oe,16,13),Ce.fillStyle="#fff",Ce.fillText(oe,16,13);let Ve=new Oo(new Rr({map:new Pr(Te)}));return Ve.scale.set(1,.5,1),Ve}let V=new Map;function O(oe){let Ae=new Mi,Te=new Mi;Ae.add(Te),t.add(Ae);let Ce=new Bn({color:Kb[oe]});o(S,Ce,0,.68,0,Te),o(L,A,0,1.32,0,Te),o(C,Ce,0,1.72,0,Te),o(R,Ce,0,1.6,0,Te),o(a(.07,.12,.05),B,-.13,1.36,.34,Te),o(a(.07,.12,.05),B,.13,1.36,.34,Te);let Ve=o(E,D,-.16,.17,0,Te),te=o(E,D,.16,.17,0,Te),ae=o(f,A,-.46,.72,0,Te),xe=o(f,A,.46,.72,0,Te);o(_,I,0,.03,0,Ae);let re=U(String(oe+1));re.position.y=2.25,Ae.add(re);let ce={root:Ae,man:Te,L:Ve,R:te,A:ae,B:xe,t:0,x:0,z:0,d:0,hop:0,fresh:!0};return V.set(oe,ce),ce}let F=new Tn(new Yo(.28,.46,10).rotateX(-Math.PI/2),new fs({color:16769136,fog:!1}));F.visible=!1,t.add(F);let W=new ea,G=new Un(new fe(0,1,0),0),Z=0,Se=0,be=0,qe=()=>{Se=innerWidth,be=innerHeight;let oe=420;e.setPixelRatio(1),e.setSize(Math.round(oe*Se/be),oe,!1),i.aspect=Se/be,i.updateProjectionMatrix()};addEventListener("resize",qe),qe();let he=0;return{actors:V,floorAt(oe,Ae){return W.setFromCamera(new vt(oe/innerWidth*2-1,1-Ae/innerHeight*2),i),W.ray.intersectPlane(G,new fe)},screenAt(oe,Ae){let Te=new fe(oe,0,Ae).project(i);return[(Te.x+1)/2*innerWidth,(1-Te.y)/2*innerHeight]},mark(oe){F.visible=!!oe,oe&&F.position.set(oe.x,.04,oe.z)},render(oe,Ae,Te){for(let[Ve,te]of V)oe.has(Ve)||(t.remove(te.root),V.delete(Ve));for(let[Ve,te]of oe){let ae=V.get(Ve)||O(Ve),xe=ae.fresh?1:1-Math.exp(-Te*12);ae.fresh=!1,ae.x+=(te.x-ae.x)*xe,ae.z+=(te.z-ae.z)*xe;let re=(te.d-ae.d)%(Math.PI*2);re>Math.PI&&(re-=Math.PI*2),re<-Math.PI&&(re+=Math.PI*2),ae.d+=re*xe,te.h!==ae.seen&&(ae.seen!==void 0&&(ae.hop=.001),ae.seen=te.h),ae.hop>0&&(ae.hop+=Te*2.2,ae.hop>=1&&(ae.hop=0)),ae.t+=Te*(te.m?11:2);let ce=te.m?Math.sin(ae.t)*.28:0;ae.L.position.z=ce,ae.R.position.z=-ce,ae.A.position.z=-ce,ae.B.position.z=ce,ae.man.position.y=Math.sin(ae.hop*Math.PI)*1.3+(te.m?Math.abs(Math.sin(ae.t))*.06:0),ae.root.position.set(ae.x,0,ae.z),ae.man.rotation.y=ae.d}Z+=Te*7,F.scale.setScalar(1+Math.sin(Z)*.18);let Ce=V.get(Ae);if(Ce){let Ve=Ce.x*.75,te=Ce.z;i.position.lerp(new fe(Ve,5.2,te+7.5),1-Math.exp(-Te*6)),i.lookAt(i.position.x,.6,i.position.z-7.5)}else he+=Te*.12,i.position.set(Math.sin(he)*2.5,3.4,13),i.lookAt(-1.5,1.2,-4);e.render(t,i)}}}var ig=new TextEncoder,Zb=new TextDecoder,Kn="Trystero",Zn="trystero",mn=(n,e)=>`${Zn}:${n}:v${e}`,Vs=Symbol.for(`${Zn}.socketInitialFailure`),sg=Symbol.for(`${Zn}.slot`),Oe=n=>new Error(`${Kn}: ${n}`),St=n=>{throw Oe(n)},Dt=JSON.stringify,Rn=n=>{try{return JSON.parse(n)}catch{throw Oe(`failed to parse JSON (${n.length} bytes)`)}},Wt=n=>ig.encode(n),xf=(n,e)=>ig.encodeInto(n,e),ma=n=>{let e=0;for(let t=0;t<n.length;t++){let i=n.charCodeAt(t);i<128?e+=1:i<2048?e+=2:i>=55296&&i<=56319&&t+1<n.length&&(n.charCodeAt(t+1)&64512)===56320?(e+=4,t++):e+=3}return e},Di=n=>Zb.decode(n),jb={alphabet:"base64url",omitPadding:!0},Qb={alphabet:"base64url"},tg=Uint8Array.prototype.toBase64,ng=Uint8Array.fromBase64,Cn=typeof tg=="function"?n=>tg.call(n,jb):n=>{let e="";for(let t=0;t<n.byteLength;t++)e+=String.fromCharCode(n[t]);return btoa(e).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")},hi=typeof ng=="function"?n=>ng(n,Qb):n=>{let e=n.replace(/-/g,"+").replace(/_/g,"/"),t=atob(e+"=".repeat((4-e.length%4)%4)),i=new Uint8Array(t.length);for(let s=0;s<t.length;s++)i[s]=t.charCodeAt(s);return i},Kl="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",Sf=/^[A-Za-z0-9_-]+$/,zr=n=>{let e=0n;for(let t of n)e=e<<8n|BigInt(t);return e},Zl=(n,e)=>{if(n.byteLength!==e.byteLength)return!1;for(let t=0;t<n.byteLength;t++)if(n[t]!==e[t])return!1;return!0},rg=n=>{let e=Wt(n),t=2166136261;for(let i=0;i<e.byteLength;i++)t=Math.imul(t^e[i],16777619);return t^=t>>>16,t=Math.imul(t,2246822507),t^=t>>>13,t=Math.imul(t,3266489909),(t^t>>>16)>>>0},sn=(n=4096)=>{let e=new Map;return{get size(){return e.size},get:t=>{if(!e.has(t))return;let i=e.get(t);return e.delete(t),e.set(t,i),i},has:t=>e.has(t),set:(t,i)=>{if(e.has(t))e.delete(t);else if(e.size>=n){let s=e.keys().next().value;s!==void 0&&e.delete(s)}e.set(t,i)},delete:t=>e.delete(t),clear:()=>e.clear(),keys:()=>[...e.keys()],entries:()=>[...e.entries()]}};var ag=()=>{},og=(n,e)=>console.error(`${Kn} ${n} error:`,e),jn=(n,e)=>{let t=new Set,i=0,s=(r,o)=>{try{let a=r(...o);a&&typeof a.then=="function"&&Promise.resolve(a).catch(c=>og(n,c))}catch(a){og(n,a)}};return[(r,o,a)=>{if(typeof r!="function")throw Oe(`${n.endsWith("handler")?n:`${n} handler`} must be a function`);let c=o?.signal;if(c?.aborted)return ag;let l=!!o?.once,u=c?new AbortController:null,d,h=()=>{switch(d.phase){case"closed":return;case"replaying":{let b=d.abortCleanup;d={phase:"closed"},b?.abort();return}case"live":{let{entry:b,abortCleanup:g}=d;d={phase:"closed"},g?.abort(),t.delete(b)&&t.size===0&&e?.(!1);return}default:St(d)}},p=[(...b)=>{d.phase==="live"&&(l&&h(),s(r,b))},h],m=()=>{switch(d.phase){case"replaying":{if(d.epoch!==i){h();return}let b=t.size===0;d={phase:"live",entry:p,abortCleanup:d.abortCleanup},t.add(p),b&&e?.(!0);return}case"live":case"closed":return;default:St(d)}};if(d={phase:"replaying",epoch:i,abortCleanup:u},u&&c&&c.addEventListener("abort",h,{once:!0,signal:u.signal}),o?.replay&&a){let b=()=>d;for(let g of a()){let y=b();if(y.phase!=="replaying"||y.epoch!==i){h();break}l&&h(),s(r,g)}}return m(),h},(...r)=>{for(let o of Array.from(t))o[0](...r)},()=>{i++;for(let r of Array.from(t))r[1]()},()=>t.size>0]},jl=(n,e)=>{let t=null;return[(i,s)=>{if(typeof i!="function")throw Oe(`${n} handler must be a function`);let r=s?.signal;if(r?.aborted)return ag;if(t)throw Oe(`${n} handler already registered; unsubscribe first`);let o=!!s?.once,a=r?new AbortController:null,c=!0,l=()=>{c&&(c=!1,a?.abort(),t?.[1]===l&&(t=null,e?.(null)))},u=((...d)=>{if(c)return o&&l(),i(...d)});return t=[u,l],a&&r&&r.addEventListener("abort",l,{once:!0,signal:a.signal}),e?.(u),l},()=>t?.[0]??null,()=>t?.[1]()]};var Ki=(n,e)=>{for(let t of e){let i=n[t];Object.defineProperty(n,t,{get:()=>i,set:()=>{throw new TypeError(`${Kn}: ${t} is a method; call ${t}(handler), which returns an unsubscribe function`)},enumerable:!0,configurable:!0})}return n},Ql=`__${Zn}Auth`,di=(n,e)=>n<e?-1:n>e?1:0,Vn=n=>console.warn(`${Kn}: ${n}`),cg=n=>Vn(`no peer with id ${n} found`),lg=()=>Vn("roles({selfAsAdmin: true}) with an ephemeral identity orphans the room on close; use identity: 'local' or an imported UserIdentity"),Qn=(n,e)=>console.error(`${Kn} ${n} error:`,e),ug=n=>Qn("action handler",n),Ni="peer disconnected",Vr=Oe(Ni),Ss="peer banned",Gn=Oe(Ss),hg=(n,e)=>({code:"banned",message:n?`${Ss}: ${n}`:Ss,...n!==void 0?{reason:n}:{},...e?{peerId:e}:{}}),Mf=Oe("peer left room"),bf=Oe("room left"),Gr="room full",Hr=Oe(Gr),ga="operation aborted",Zi="insufficient authority",wf=Oe("invalid ECDSA P-256 public key"),Gs=n=>Oe(`${n} must be a positive safe integer`),ya=n=>Oe(`${n} requires roles() in joinRoom config`),fg=ya("self-certifying room ID"),eu=n=>Oe(`action type "${n}" cannot be redefined`),ji=n=>`invalid action ${n}`,_a=n=>`no active peer with id ${n}`,tu=n=>Oe(`${n} is required`),{floor:ew}=Math,nu=(n,e)=>Array(n).fill(void 0).map(e),tw=248,Ms=n=>{if(n<=0)return"";let e=new Uint8Array(Math.ceil(n*1.15)+4),t="";for(;t.length<n;){crypto.getRandomValues(e);for(let i=0;i<e.byteLength&&t.length<n;i++){let s=e[i];s<tw&&(t+=Kl[s%62])}}return t},Jt=Promise.all.bind(Promise),dg=typeof window<"u",Wr=Object.entries,iu=Object.fromEntries,su=Object.keys,pg=Object.values,Qe=()=>{},ru="candidate",It=n=>(n!=null&&clearTimeout(n),null),Ot=n=>{n?.unref?.()},yn=(n,e)=>n instanceof Error&&n.message?n.message:typeof n=="string"&&n?n:Dt(n??e),In=(n,e)=>n instanceof Error?n:Oe(yn(n,e)),va=(...n)=>Dt(n),mg=(n,e)=>{let t=[...n],i=(Math.trunc(e)||1)>>>0,s=()=>{i=i+1831565813>>>0;let o=Math.imul(i^i>>>15,1|i);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296},r=t.length;for(;r;){let o=ew(s()*r--),a=t[r];t[r]=t[o],t[o]=a}return t},gg=(n,e=Number.MAX_SAFE_INTEGER)=>rg(n)%e,nw=new WeakSet,iw=n=>(nw.add(n),n);var ou=n=>iw(Oe(n)),yg=new RegExp("^[0-9A-Za-z]{22}$"),au=new RegExp("^(.+)~([0-9A-Za-z]{22})$"),sw=n=>{let e=au.exec(n);return e?.[1]&&e[2]?[e[1],e[2]]:[n,null]},_g=(n,e)=>`${sw(n)[0]}~${e}`,vg=n=>{if(typeof Blob<"u"&&n instanceof Blob)return[2,n];if(n instanceof ArrayBuffer||ArrayBuffer.isView(n))return[2,n instanceof ArrayBuffer?new Uint8Array(n):new Uint8Array(n.buffer,n.byteOffset,n.byteLength)];let e=typeof n=="string";return[e?0:1,Wt(e?n:Dt(n))]},xa=(n,e)=>n.some(({urls:t})=>[t].flat().some(i=>e.test(i))),un=n=>!!(n&&typeof n=="object"&&!Array.isArray(n)),gn=n=>typeof n=="string"&&n.length>0,fi=n=>typeof n=="number"&&Number.isSafeInteger(n)&&n>0,Af=n=>typeof n=="string"&&n.length>=64&&n.length<=128,cu=n=>un(n)&&n.v===1&&gn(n.certId)&&gn(n.issuerPubKey)&&gn(n.subUserId)&&gn(n.appId)&&gn(n.roomId)&&Array.isArray(n.roles)&&n.roles.length>0&&n.roles.every(gn)&&fi(n.seq)&&fi(n.iat)&&Af(n.sig),Sa=(n,e,t=3e4)=>{let i=sn(n);return[s=>{let r=Date.now(),o=i.get(s);return(!o||r-o[1]>t)&&(o=[0,r],i.set(s,o)),++o[0]>=e},s=>{i.delete(s)},s=>{let r=i.get(s);return!!(r&&Date.now()-r[1]<=t&&r[0]>=e)}]};var rw=2,ow=1500,aw=15e3,cw=32,lw=1e4,Tf=n=>n===void 0||typeof n=="string"&&n.length<=512,uw=(n,e)=>{let t=(2166136261^e)>>>0;for(let i=0;i<n.length;i++)t^=n.charCodeAt(i),t=Math.imul(t,16777619)>>>0;return t},hw=n=>n.phase==="in-flight"||n.phase==="completed",xg=({fanout:n=rw,pullTimeoutMs:e=ow,periodicIntervalMs:t=aw,maxPages:i=cw,canSync:s=()=>!0,getDirectPeers:r,isPeerSendable:o,sendPull:a})=>{let c=crypto.getRandomValues(new Uint32Array(1))[0],l=new Map,u="active",d=0,h=()=>{let I=0;for(let U of l.values())U.phase==="completed"&&I++;return I},p=()=>{let I=0;for(let U of l.values())hw(U)&&I++;return I},m=()=>{for(let I of l.values())if(I.phase==="in-flight")return!0;return!1},b=I=>{let U=l.get(I);if(U)switch(U.phase){case"in-flight":It(U.timer),l.delete(I);return;case"completed":case"cooldown":l.delete(I);return;default:St(U)}},g=(I,U)=>{let V=l.get(I);return V?.phase!=="cooldown"?!1:U>=V.until?(l.delete(I),!1):!0},y=(I=!0)=>{let U=Date.now();return r().filter(V=>o(V)&&(!I||!g(V,U))).map(V=>[V,uw(V,c)]).sort((V,O)=>V[1]-O[1]||di(V[0],O[0])).map(([V])=>V)},S=(I,U)=>{let V=l.get(I);u==="closed"||V?.phase!=="in-flight"||V.pullId!==U||(It(V.timer),o(I)?l.set(I,{phase:"cooldown",until:Date.now()+lw}):l.delete(I),h()<n&&C())},L=(I,U)=>{let V=setTimeout(()=>S(I,U),e);return Ot(V),V},E=(I,U,V=0,O=!1)=>{if(u==="closed"||!s()||V>=i||!o(I))return b(I),!1;let F=l.get(I);F?.phase==="in-flight"&&It(F.timer);let W=Symbol(),G=L(I,W);return l.set(I,{phase:"in-flight",pullId:W,timer:G,pages:V+1,staleDigest:O}),Promise.resolve().then(()=>a(I,U)).catch(()=>S(I,W)),!0},C=()=>{if(u==="closed"||!s())return;let I=p();for(let U of y()){if(I>=n)break;!l.has(U)&&E(U)&&I++}},R=(I,U=!1)=>{if(u==="closed"||!s())return;let V=l.get(I);if(!V){E(I);return}switch(V.phase){case"in-flight":U&&!V.staleDigest&&l.set(I,{...V,staleDigest:!0});return;case"completed":U&&E(I);return;case"cooldown":E(I);return;default:St(V)}},f=(I,U)=>{let V=l.get(I);if(!(u==="closed"||V?.phase!=="in-flight")){if(U&&V.pages<i){E(I,U,V.pages,V.staleDigest);return}if(It(V.timer),V.staleDigest){l.delete(I),E(I);return}l.set(I,{phase:"completed"})}},_=(I,U=!1)=>{if(u==="closed")return;let V=l.get(I);V?.phase==="in-flight"?V.staleDigest||l.set(I,{...V,staleDigest:!0}):l.delete(I),U&&R(I,!0),C()},M=I=>{b(I),u!=="closed"&&h()<n&&C()},A=()=>{u!=="active"||r().length===0||(u="repull-queued",queueMicrotask(()=>{if(u==="repull-queued"&&(u="active",!!s())){for(let[I,U]of l)switch(U.phase){case"completed":l.delete(I);break;case"in-flight":U.staleDigest||l.set(I,{...U,staleDigest:!0});break;case"cooldown":break;default:St(U)}C()}}))},D=t>0?setInterval(()=>{if(u==="closed"||!s()||m())return;let I=y();if(I.length===0&&(I=y(!1)),I.length===0)return;let U=I[d++%I.length];E(U)},t):void 0;return Ot(D),{pullPeer:R,onSyncPage:f,onPeerJoined:_,onPeerDisconnected:M,scheduleRepull:A,isPullInFlight:I=>l.get(I)?.phase==="in-flight",destroy:()=>{u="closed",D!==void 0&&clearInterval(D);for(let I of l.values())I.phase==="in-flight"&&It(I.timer);l.clear()}}};var Rf={name:"ECDSA",namedCurve:"P-256"};var bg={name:"ECDSA",hash:"SHA-256"},lu="AES-GCM",Ma=12,fw="HMAC",dw=6e5,Sg=new Uint8Array(32),pw=Wt(mn("room-aes",3)),mw=Wt(mn("room-hmac",3)),Mg=sn(4096),Ef=sn(64),Cf=115792089210356248762697446949407573529996955224135760342422259061068512044369n,wg=Cf>>1n;var Xr=n=>{if(n.byteLength!==64)return n;let e=zr(n.subarray(32,64));if(e<=wg)return n;let t=n.slice(),i=Cf-e;for(let s=63;s>=32;s--)t[s]=Number(i&255n),i>>=8n;return t},Pf=n=>{if(n.byteLength!==64)return!1;let e=zr(n.subarray(0,32)),t=zr(n.subarray(32,64));return e>0n&&e<Cf&&t>0n&&t<=wg},qr=async n=>new Uint8Array(await crypto.subtle.digest("SHA-256",typeof n=="string"?Wt(n):n)),Hs=async(n,e)=>Xr(new Uint8Array(await crypto.subtle.sign(bg,n,e))),uu=(n,e,t)=>crypto.subtle.verify(bg,n,e,t),ba=async n=>{let e=Mg.get(n);if(e!==void 0)return e;let t=Cn(await qr(n));return Mg.set(n,t),t},gw=(n,e,t)=>{let i=Dt([n,e,t]),s=Ef.get(i);if(s)return s;let r=(async()=>{let[o,a]=await Promise.all([crypto.subtle.importKey("raw",Wt(n),"PBKDF2",!1,["deriveBits"]),qr(Dt([mn("pbkdf2-master",3),e,t]))]),c=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",salt:a,iterations:dw,hash:"SHA-256"},o,256));try{let l=await crypto.subtle.importKey("raw",c,"HKDF",!1,["deriveKey"]),[u,d]=await Promise.all([crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:Sg,info:pw},l,{name:lu,length:256},!1,["encrypt","decrypt"]),crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:Sg,info:mw},l,{name:fw,hash:"SHA-256",length:256},!1,["sign","verify"])]);return{aesKey:u,hmacKey:d}}finally{c.fill(0)}})();return r.catch(()=>{Ef.delete(i)}),Ef.set(i,r),r},Ag=async(n,e,t)=>{if(!n){let i=await qr(Dt([mn("room-aes",3),e,t]));return crypto.subtle.importKey("raw",i,{name:lu},!1,["encrypt","decrypt"])}return(await gw(n,e,t)).aesKey};var Tg=(n,e)=>e===void 0?{name:lu,iv:n}:{name:lu,iv:n,additionalData:Wt(e)},Eg=async(n,e,t)=>{let i=crypto.getRandomValues(new Uint8Array(Ma)),s=new Uint8Array(await crypto.subtle.encrypt(Tg(i,t),await n,Wt(e))),r=new Uint8Array(Ma+s.byteLength);return r.set(i,0),r.set(s,Ma),Cn(r)},Rg=async(n,e,t)=>{if(typeof e!="string"||!Sf.test(e))throw Oe("invalid ciphertext");let i=hi(e);if(i.byteLength<28||Cn(i)!==e)throw Oe("invalid ciphertext");return Di(await crypto.subtle.decrypt(Tg(i.subarray(0,Ma),t),await n,i.subarray(Ma)))};var yw=`${Zn}:user_identity:v1:`,_w=`${Zn}_identity_v1`,Yr="identities",hu=n=>Oe(`IndexedDB ${n} failed`),Cg=Wt(mn("idb-key-probe",1)),fu=n=>({userId:n.userId,signPubJwk:n.signPubJwk,sign:e=>Hs(n.privateKey,e)}),vw=()=>new Promise((n,e)=>{let t=indexedDB.open(_w,1);t.onupgradeneeded=()=>{let i=t.result;i.objectStoreNames.contains(Yr)||i.createObjectStore(Yr)},t.onsuccess=()=>n(t.result),t.onerror=()=>e(t.error??hu("open"))}),xw=(n,e)=>new Promise((t,i)=>{let s=n.transaction(Yr,"readonly").objectStore(Yr).get(e);s.onsuccess=()=>t(s.result),s.onerror=()=>i(s.error??hu("get"))}),Pg=(n,e,t)=>new Promise((i,s)=>{let r=n.transaction(Yr,"readwrite"),o,a=l=>{switch(o.phase){case"pending":case"staged":o={phase:"staged",value:l};return;case"done":return;default:St(o)}},c=l=>{switch(o.phase){case"pending":case"staged":o={phase:"done"},s(l instanceof Error?l:r.error??hu(t));return;case"done":return;default:St(o)}};o={phase:"pending"},r.oncomplete=()=>{switch(o.phase){case"staged":{let{value:l}=o;o={phase:"done"},i(l);return}case"pending":o={phase:"done"},s(hu(t));return;case"done":return;default:St(o)}},r.onabort=()=>c(r.error),r.onerror=l=>c(l?.target?.error??r.error);try{e(r.objectStore(Yr),a)}catch(l){c(l)}}),Sw=(n,e,t)=>Pg(n,(i,s)=>{s(t),i.put(t,e)},"put"),Mw=(n,e,t)=>Pg(n,(i,s)=>{let r=i.get(e);r.onsuccess=()=>{let o=r.result;if(o!==void 0){s([o,!0]);return}s([t,!1]),i.add(t,e)}},"add"),bw=async(n,e,t)=>{if(!n||typeof n!="object"||!n.userId||!n.signPubJwk||!n.privateKey||!await e(n.userId,n.signPubJwk))return!1;try{return await t(await Hs(n.privateKey,Cg),Cg,n.signPubJwk)}catch{return!1}},ww=async(n,e)=>{let t=`${yw}${n}`,i=async()=>{let r=await vw();try{return await e(r)}finally{r.close()}},s=typeof navigator<"u"?navigator.locks:void 0;return typeof s?.request=="function"?s.request(t,i):i()},Ig=(n,e,t,i)=>ww(n,async s=>{let r=async u=>await bw(u,t,i)?u:Sw(s,n,await e()),o=await xw(s,n);if(o!==void 0)return fu(await r(o));let a=await e(),[c,l]=await Mw(s,n,a);return fu(l?await r(c):c)});var If=62n,YC=`${Zn}_uk_`,Og=4096,Aw=2097152,Tw=8192,Lg=Wt(mn("identity-self-test",1));var Bg=Oe("invalid custom user identity; userId does not match signPubJwk"),kg=Oe('invalid custom user identity; use "local", "none", loader, or importUserIdentity()'),Ew=Oe("invalid custom user identity signature; sign() must return a valid 64-byte IEEE P1363 ECDSA P-256 SHA-256 signature"),Dg=(n,e)=>{let t=If**BigInt(e),i=zr(n)%t,s="";for(let r=0;r<e;r++)s=Kl[Number(i%If)]+s,i/=If;return s},yu=n=>{let e,t;if(typeof n=="string"){if(n.length!==87||n[43]!==".")return null;e=n.slice(0,43),t=n.slice(44)}else{if(!n||typeof n!="object"||n.d!==void 0||n.kty&&n.kty!=="EC"||n.crv&&n.crv!=="P-256"||typeof n.x!="string"||typeof n.y!="string"||!n.x||!n.y)return null;e=n.x,t=n.y}try{let i=hi(e),s=hi(t);if(i.byteLength!==32||s.byteLength!==32||Cn(i)!==e||Cn(s)!==t)return null;let r=new Uint8Array(65);return r[0]=4,r.set(i,1),r.set(s,33),r}catch{return null}},Ff=(n="",e="",t="P-256",i="EC")=>({crv:t,kty:i,x:n,y:e}),zg=n=>{if(typeof n=="object"&&n!==null){let e=gu.get(n);if(e)return e.compactPub}return yu(n)?typeof n=="string"?n:`${n.x}.${n.y}`:null},$r=n=>{let e=zg(n);if(!e)throw wf;return e},Aa=n=>typeof n=="string"&&yu(n)?Ff(n.slice(0,43),n.slice(44)):null,Df=sn(),gu=new WeakMap,Lf=new Map,Of=n=>{if(typeof n=="object"&&n!==null){let t=gu.get(n);if(t)return t}let e=zg(n);return e?Df.get(e):void 0},Jr=(n,e)=>{if(typeof n=="object"&&n!==null){let l=gu.get(n);if(l)return Promise.resolve(l)}let t=yu(n);if(!t)return Promise.resolve(null);let i=typeof n=="string"?n.slice(0,43):n.x,s=typeof n=="string"?n.slice(44):n.y,r=`${i}.${s}`,o=Df.get(r);if(o)return Promise.resolve(o);let a=Lf.get(r);if(a)return a;let c=(async()=>{try{let[l,u,d]=await Promise.all([e?Promise.resolve(e):crypto.subtle.importKey("raw",t,Rf,!1,["verify"]),qr(`${mn("pid",1)}:${r}`),qr(`${mn("uid",1)}:${r}`)]),h=Object.freeze(Ff(i,s)),p={compactPub:r,cleanJwk:h,verifyKey:l,peerId:Dg(u,20),userId:Dg(d,22)};return gu.set(h,p),Df.set(r,p),p}catch{return null}finally{Lf.delete(r)}})();return Lf.set(r,c),c},_u=n=>typeof n=="string"&&yg.test(n),Rw=()=>{let n=new Map,e=0;return{get:t=>{let i=n.get(t);return i!==void 0&&(n.delete(t),n.set(t,i)),i},set:(t,i)=>{let s=n.get(t);for(s!==void 0&&(e-=s.byteLength,n.delete(t));n.size>=Tw||n.size>0&&e+i.byteLength>Aw;){let r=n.keys().next().value;if(r===void 0)break;let o=n.get(r);o&&(e-=o.byteLength),n.delete(r)}n.set(t,i),e+=i.byteLength}}},Nf=Rw(),bs=new Map,Kr=(n,e,t)=>{if(!n||n.byteLength!==64)return!1;let i=Of(t);if(i&&e.byteLength<=Og){let s=Nf.get(`${i.compactPub}:${Cn(n)}`);if(s)return Zl(s,e)}return Cw(n,e,t,i)},Cw=async(n,e,t,i)=>{let s=i??await Jr(t);if(!s)return!1;if(e.byteLength>Og){if(!Pf(n))return!1;try{return await uu(s.verifyKey,n,e)}catch{return!1}}let r=`${s.compactPub}:${Cn(n)}`,o=Nf.get(r);if(o)return Zl(o,e);if(!Pf(n))return!1;let a=bs.get(r);if(a&&Zl(a[0],e))return a[1];let c=e.slice(),l=uu(s.verifyKey,n,c).then(u=>u?(Nf.set(r,c),bs.get(r)?.[1]===l&&bs.delete(r),!0):(bs.get(r)?.[1]===l&&bs.delete(r),!1),()=>(bs.get(r)?.[1]===l&&bs.delete(r),!1));return bs.set(r,[c,l]),l},Vg=(n,e,t)=>{let i=Of(e);return i?i[t]===n:Jr(e).then(s=>!!(s&&s[t]===n))},Gg=(n,e)=>!!(n&&typeof n=="string")&&Vg(n,e,"peerId"),Bf=(n,e)=>_u(n)&&Vg(n,e,"userId"),Hg=async n=>{let e=await crypto.subtle.generateKey(Rf,n,["sign","verify"]),t=await crypto.subtle.exportKey("jwk",n?e.privateKey:e.publicKey),i=await Jr(Ff(t.x,t.y),e.publicKey);if(!i)throw wf;return[e,t,i]},Pw="__default__",Iw=8,Wg=n=>n||Pw,Ng=new Map,du=sn(),pu=sn(),kf=n=>{let e=Ng.get(n);return e||(e={epoch:0,inFlightLoad:null,opTail:Promise.resolve()},Ng.set(n,e)),e},Lw=(n,e)=>{let t=n.opTail.catch(Qe).then(e);return n.opTail=t.catch(Qe),t},Dw=0,vu=()=>`c${++Dw}`,Xg=(n,e="",t=kf(n).epoch)=>`${e}\0${t}\0${n}`,Nw=()=>Hg(!1).then(([n,,e])=>({peerId:e.peerId,signPrivateKey:n.privateKey,signPublicKey:n.publicKey,signPubJwk:e.cleanJwk,sign:t=>Hs(n.privateKey,t)})),qg=(n,e)=>{let t=Wg(n),i=Xg(t,e),s=du.get(i);if(s)return s;let r=Nw();return r.catch(()=>{du.get(i)===r&&du.delete(i)}),du.set(i,r),r},Ug=new WeakMap,wa=new WeakSet;var Yg=async()=>{let[n,,e]=await Hg(!1);return{userId:e.userId,signPubJwk:e.cleanJwk,privateKey:n.privateKey}},Uw=()=>Yg().then(n=>{let e=fu(n);return wa.add(e),e});var $g=n=>!!(n&&typeof n=="object"&&typeof n.userId=="string"&&_u(n.userId)&&n.signPubJwk&&yu(n.signPubJwk)&&typeof n.sign=="function"),zf=(n,e,t=n.signPubJwk)=>{let i=wa.has(n),s={userId:n.userId,signPubJwk:t,sign:i?n.sign:async o=>Xr(new Uint8Array(await n.sign(o))),persistence:e},r=Ug.get(n);return r!==void 0&&Ug.set(s,r),i&&wa.add(s),s},Fg=async n=>{if(!$g(n))throw kg;let e=await Jr(n.signPubJwk);if(!e||e.userId!==n.userId)throw Bg;if(!wa.has(n)){let t;try{t=new Uint8Array(await n.sign(Lg.slice()))}catch(s){throw Oe(`custom user identity sign() failed startup check: ${s instanceof Error?s.message:String(s)}`)}let i=Xr(t);if(i.byteLength!==64||!await uu(e.verifyKey,i,Lg))throw Ew}return zf(n,n.persistence??"custom",e.cleanJwk)},Uf=()=>{try{return typeof globalThis<"u"&&"indexedDB"in globalThis&&!!globalThis.indexedDB}catch{return!1}},Jg=n=>n==="none"||(n===void 0||n==="local")&&!Uf(),xu=n=>{let e=n?.identity;if(!(e===void 0||e==="none"||e==="local"||typeof e=="function")){if($g(e)){let t=Of(e.signPubJwk);if(t&&t.userId!==e.userId)throw Bg;return}throw kg}},mu=(n,e="",t=kf(n).epoch)=>{let i=Xg(n,e,t),s=pu.get(i);if(s)return s;let r=Uw().then(o=>zf(o,"none"));return r.catch(()=>{pu.get(i)===r&&pu.delete(i)}),pu.set(i,r),r},Fw=Oe("identity epoch superseded by clearUserIdentity"),Ow=(n,e,t)=>{let i=Lw(e,async()=>{if(e.epoch!==t)throw Fw;let s=await Ig(n,Yg,Bf,Kr);return wa.add(s),zf(s,"local")}).finally(()=>{e.inFlightLoad?.promise===i&&(e.inFlightLoad=null)});return e.inFlightLoad={epoch:t,promise:i},i};var Kg=async(n,e,t,i)=>{let s=t?.identity;if(typeof s=="function")return Fg(await s({appId:n,roomId:e}));if(s!==void 0&&s!=="none"&&s!=="local")return Fg(s);let r=Wg(n),o=kf(r);if((s==="none"||s==="local"?s:Uf()?"local":"none")==="none")return mu(r,i,o.epoch);if(!Uf())return Vn("IndexedDB unavailable; falling back to identity: 'none'"),mu(r,i,o.epoch);for(let a=0;a<Iw;a++){let c=o.epoch,l=o.inFlightLoad?.epoch===c?o.inFlightLoad.promise:Ow(r,o,c);try{let u=await l;if(o.epoch===c)return u}catch{if(o.epoch!==c)continue;return Vn("IndexedDB unavailable; falling back to identity: 'none'"),mu(r,i,c)}}return mu(r,i,o.epoch)};var Gf=[0,0],Hf=6e4,Ta=1e4,Vf=5e3,Bw=64,Zg=(n,e,t=1)=>Dt([mn(n,t),...e]),Wf=n=>Array.isArray(n)&&n.length===2&&fi(n[0])&&typeof n[1]=="number"&&Number.isSafeInteger(n[1])&&n[1]>=0,Ea=(n,e)=>n[0]-e[0]||n[1]-e[1],jg=async(n,e)=>{let t=Wt(e),i=typeof n=="function"?Xr(await n(t)):await Hs(n,t);return Cn(i)},Qg=(n,e,t)=>{try{let i=Kr(hi(t),Wt(e),n);return typeof i=="boolean"?i:i.catch(()=>!1)}catch{return!1}},Ws=(n,e=Number.POSITIVE_INFINITY)=>{let t=new Set,i=(o,a)=>{if(a>Bw)return null;if(o===null||typeof o=="boolean")return String(o);if(typeof o=="number")return Number.isFinite(o)?Dt(o):null;if(typeof o=="string")return Dt(o);if(typeof o!="object")return null;let c=o;if(t.has(c))return null;let l=Array.isArray(c);if(!l){let u=Object.getPrototypeOf(c);if(u!==Object.prototype&&u!==null)return null}t.add(c);try{if(l){let p=[];for(let m=0;m<c.length;m++){let b=i(c[m],a+1);if(b===null)return null;p.push(b)}return`[${p.join(",")}]`}let u=c,d=su(u).sort(),h=[];for(let p=0;p<d.length;p++){let m=d[p],b=u[m];if(b===void 0)continue;let g=i(b,a+1);if(g===null)return null;h.push(`${Dt(m)}:${g}`)}return`{${h.join(",")}}`}finally{t.delete(c)}},s=i(n,0);if(s===null)return 0;let r=ma(s);return r>e?1:[s,r]},e0=n=>{let e=Ws(n);if(!Array.isArray(e))throw Oe("value must be valid finite JSON");return e[0]},t0=(n=0)=>{let e=n,t=0;return{peek:()=>e,observe:(i,s=Vf)=>{let r=Math.min(i,Date.now()+s);r>e&&(e=r,t=0)},next:(i=0)=>{let s=Date.now(),r=Math.max(s,e+1,i),o=s+Vf;return r<=o?e=r:o>e&&(e=o),t=0,r},nextHlc:(i,s=Gf,r=Ta)=>{let o=Date.now(),a=Math.max(o,e,s[0]);if(a>o+r)throw Oe(`state clock skew exceeded for "${i}"`);let c=a>e&&a>s[0]?0:Math.max(a===e?t:-1,a===s[0]?s[1]:-1)+1,l=o+Vf;return a<=l?(e=a,t=c):l>e&&(e=l,t=0),[a,c]}}};var n0=(n,e,t=512)=>{let i=sn(t);return{consume:(s,r=1)=>{let o=Date.now(),a=i.get(s);if(!a)return e<r?!1:(i.set(s,[e-r,o]),!0);let c=Math.max(0,o-a[1])/1e3;return c>0&&(a[0]=Math.min(e,a[0]+c*n),a[1]=o),a[0]<r?!1:(a[0]-=r,!0)},delete:s=>{i.delete(s)},clear:()=>{i.clear()}}};var{min:kw}=Math,Xf=3333,zw=6e4,Vw=Oe("relay socket closed"),Xs=sn(256),Gw=n=>n.phase==="connecting"||n.phase==="open",i0=n=>n.phase==="backoff-wait"||n.phase==="parked-offline",jr=new Set,Zr=new WeakMap,Hw=n=>!!n.isClosed,a0="auto",pi=!1,s0=null,Yf=(n,e,t,i=!1)=>n.relayConfig?.urls||(i?mg(e,gg(n.appId)):e).slice(0,n.relayConfig?.redundancy??t),Ww=()=>{pi=!0,jr.forEach(n=>n[0]())},r0=()=>{pi=!1,Xs.clear(),jr.forEach(n=>n[1]())},c0=()=>{if(s0||typeof addEventListener!="function")return;let n=new AbortController,{signal:e}=n;addEventListener("online",r0,{signal:e}),addEventListener("offline",Ww,{signal:e}),typeof document<"u"&&typeof document.addEventListener=="function"&&document.addEventListener("visibilitychange",()=>{!pi&&document.visibilityState==="visible"&&r0()},{signal:e}),s0=()=>n.abort()};var o0=n=>{n.onopen=n.onclose=n.onmessage=null,n.close()},$f=(n,e,t)=>{let i={url:n,isClosed:!1,send:Qe},s=new Set,r={phase:"parked-offline",didOpen:!1},o=p=>{s.forEach(m=>m(p)),s.clear()},a=()=>{let{promise:p,resolve:m,reject:b}=Promise.withResolvers();return p.catch(Qe),Object.defineProperty(p,Vs,{value:()=>r.phase==="open"||r.phase==="closed"||pi?Promise.resolve(null):r.phase==="backoff-wait"&&r.attemptFailure?Promise.resolve(r.attemptFailure):new Promise(g=>{s.add(g)}),enumerable:!1,configurable:!0}),{promise:p,resolve:m,reject:b}},c=a();i.ready=c.promise;let l=()=>{c=a(),i.ready=c.promise};a0==="auto"&&c0();let u=p=>p.phase==="open"?!0:p.didOpen,d=()=>{switch(r.phase){case"closed":case"connecting":case"open":return;case"backoff-wait":if(clearTimeout(r.timer),pi){r={phase:"parked-offline",didOpen:r.didOpen};return}break;case"parked-offline":if(pi)return;break;default:St(r)}let p=r.didOpen,m=new WebSocket(n);i.socket=m,i.url=m.url??n,r={phase:"connecting",socket:m,didOpen:p},m.onclose=()=>{if(!Gw(r)||r.socket!==m)return;let b=r.phase==="open",g=u(r);if(i.send=Qe,b&&l(),pi){r={phase:"parked-offline",didOpen:g},b||o(null);return}let y=b?null:Oe(`failed to connect to relay ${i.url}`);y&&o(y);let S=Xs.get(n)??Xf;Xs.set(n,S);let L=setTimeout(d,Math.random()*S);Xs.set(n,kw(S*2,zw)),r={phase:"backoff-wait",didOpen:g,timer:L,attemptFailure:y}},m.onmessage=b=>{try{e(String(b.data))}catch{}},m.onopen=()=>{if(r.phase!=="connecting"||r.socket!==m)return;let b=r.didOpen;r={phase:"open",socket:m},o(null),c.resolve(i),Xs.set(n,Xf),b&&t?.()},i.send=b=>{m.readyState===1&&m.send(b)}},h=[()=>{switch(r.phase){case"closed":case"parked-offline":return;case"backoff-wait":clearTimeout(r.timer),r={phase:"parked-offline",didOpen:r.didOpen},o(null);return;case"connecting":case"open":{let p=r.phase==="open",m=u(r),b=r.socket;i.send=Qe,r={phase:"parked-offline",didOpen:m},p&&l(),o(null),o0(b);return}default:St(r)}},()=>{r.phase!=="closed"&&(Xs.set(n,Xf),i0(r)&&d())}];return jr.add(h),Zr.set(i,()=>{!pi&&i0(r)&&h[1]()}),i.close=()=>{if(r.phase==="closed")return;let p=r;switch(i.isClosed=!0,i.send=Qe,r={phase:"closed"},o(null),c.reject(Vw),jr.delete(h),Zr.delete(i),Xs.delete(n),p.phase){case"parked-offline":break;case"backoff-wait":clearTimeout(p.timer);break;case"connecting":case"open":o0(p.socket);break;default:St(p)}},pi||d(),i},Jf=()=>{let n=new WeakMap;return{forRelay:e=>{let t=n.get(e);return t||(t=Object.create(null),n.set(e,t)),t}}},qf=new WeakMap,l0=n=>{if(n&&typeof n=="object"){let e=qf.get(n);e&&(qf.delete(n),e())}},Kf=(n,e,t,i)=>{let s=new Map,r=new WeakMap,o=new WeakMap,a=new WeakSet,c=new WeakMap,l=t??Hw,u=d=>{let h=r.get(d);h!==void 0&&s.get(h)===d&&s.delete(h);let p=c.get(d);p&&(c.delete(d),jr.delete(p),Zr.delete(d))};return{register:(d,h)=>{let p=s.get(d);if(p&&l(p)&&(u(p),o.delete(p),p=void 0),p)Zr.get(p)?.();else{let m=h();if(p=m,s.set(d,m),r.set(m,d),i){a0==="auto"&&c0();let b=[()=>i(m,!1),()=>i(m,!0)];c.set(m,b),jr.add(b),Zr.set(m,()=>{pi||i(m,!0)}),i(m,!pi)}}return p},lease:(d,h)=>{Zr.get(d)?.(),o.set(d,(o.get(d)??0)+1);let p=Promise.resolve(h).then(g=>g);p.catch(Qe);let m=h[Vs];typeof m=="function"&&Object.defineProperty(p,Vs,{value:m,enumerable:!1,configurable:!0});let b=!1;return qf.set(p,()=>{if(b)return;b=!0;let g=o.get(d);if(!(!g||g<=0)){if(g>1){o.set(d,g-1);return}o.delete(d),u(d),!a.has(d)&&!l(d)&&(a.add(d),e?.(d))}}),p},evict:u,getSockets:()=>iu([...s.entries()].flatMap(([d,h])=>{let p=l(h)?void 0:n(h);return p?[[d,p]]:[]}))}};var Su=0,Ra=1,Zf=2,jf=3,Ca=4,Mu=5,Yw=64,Qf=36,ed=48,ws=6,Qr=14,u0=16384-Qr,h0=65536-Qr,$w=256*1024**2,f0=1024**2,Jw=1024,Kw=64,Zw=128,jw=8,Qw=32,td="payload exceeds receiver size limit",nd=ji("payload"),e1=0,t1=1,g0=2,bu={pending:{waiting:!0,reserved:!1,active:!1,admitted:!1},deciding:{waiting:!0,reserved:!1,active:!1,admitted:!1},queued:{waiting:!0,reserved:!1,active:!1,admitted:!0},accepted:{waiting:!1,reserved:!0,active:!0,admitted:!0},receiving:{waiting:!1,reserved:!0,active:!0,admitted:!0},buffered:{waiting:!1,reserved:!0,active:!1,admitted:!0},closed:{waiting:!1,reserved:!1,active:!1,admitted:!1}},n1=n=>n.phase==="failed"||n.phase==="done",_n=(n,e)=>{let t=Object.assign(Oe(e),{kind:n});return n==="aborted"&&(t.name="AbortError"),t},Pa=n=>{if(n?.aborted)throw _n("aborted",ga)},wu=n=>new DataView(n.buffer,n.byteOffset,n.byteLength),d0=(n,e,t=ws)=>{let i=new Uint8Array(t);return i[0]=3,i[1]=n,wu(i).setUint32(2,e),i},p0=(n,e,t)=>{let i=()=>{let r=12e4-(Date.now()-n());if(r>0){let o=setTimeout(i,r);Ot(o),t(o)}else e()},s=setTimeout(i,12e4);return Ot(s),s},i1=n=>Di(n.subarray(2,34)).replaceAll("\0",""),s1=(n,e)=>{let t;try{t=n()}catch{return e(!1)}return typeof t=="boolean"?e(t):Promise.resolve(t).then(i=>e(i===!0),()=>e(!1))},id=(n,e,t)=>e===g0?t?n.slice():n:e===t1?Rn(Di(n)):Di(n),y0=(n,e,t,i)=>{try{n.onProgress(e,t,i)}catch(s){Qn("progress handler",s)}},sd=(n,e,t,i)=>{y0(n,1,t,i);try{n.receiver?.(e,t,i)}catch(s){ug(s)}},_0=({resolveTransport:n,getPeerIds:e,canReceiveFromPeer:t,onPeerError:i,broadcastInline:s,checkAborted:r=Pa,onUnknownType:o,maxReceiveBytes:a=$w})=>{if(!Number.isSafeInteger(a)||a<=0)throw Gs("maxReceiveBytes");let c=new Map,l=new Map,u=new Map,d=new Map,h=new Map,p=new Map,m=new Set,b=new Map,g=new WeakSet,y=null,S=0,L=0,E=0,C=0,R=!1,f=!1,_=()=>_n("disconnected",Ni),M=ji("frame"),A=N=>N.state.phase!=="closed",D=N=>Math.min(a,N?.maxPayloadBytes??a),B=()=>{R&&(f=!0)},I=(N,J,pe=!0)=>{let T=n(N,!0);T&&!g.has(T)&&(g.add(T),Vn(`${J}; disconnecting peer ${N}`),i(N,pe?ou(J):Oe(J)))},U=(N,J,pe,T,x="")=>{if(!J||!J.isOpen)return;let H=Wt(x).subarray(0,200),ie=d0(T,pe,ws+H.length);ie.set(H,ws);try{if(J.bufferedAmount>f0)throw Oe("control send buffer is full");J.sendFrame(ie,pe)}catch{I(N,"unable to send action control",!1)}},V=(N,J,pe,T="")=>{U(N,n(N,!0),J,pe,T)},O=(N,J,pe,T)=>{pe?.[3](J),l.get(N.type)?.onReject?.(N.peerId,N.metadata,J),T!==void 0&&V(N.peerId,T,Ca,J)},F=N=>{for(let J of Array.from(m))J.message.peerId===N&&(m.delete(J),m.add(J))},W=N=>{E--;let J=(b.get(N)??1)-1;J>0?b.set(N,J):b.delete(N)},G=(N,J)=>{let pe=bu[N.state.phase],T=bu[J.phase],{peerId:x,size:H}=N.message,ie=h.get(x);pe.reserved!==T.reserved&&(C+=T.reserved?H:-H,T.reserved||B()),pe.waiting!==T.waiting&&(T.waiting?m.add(N):m.delete(N)),pe.active!==T.active&&ie&&(T.active?ie.activeBulk=N:ie.activeBulk===N&&(ie.activeBulk=null,F(x))),N.state=J,J.phase==="buffered"&&B()},Z=N=>{if(N.state.phase==="closed")return!1;let{peerId:J}=N.message,pe=h.get(J);N.unbindScopeAbort?.(),N.unbindScopeAbort=null,N.timer=It(N.timer);let T=N.controller;if(N.controller=null,N.kind==="inline"){N.state={phase:"closed"};let x=pe?.inlineQueues.get(N.queueKey);if(x){let H=x.indexOf(N);H>=0&&x.splice(H,1),x.length||pe.inlineQueues.delete(N.queueKey)}}else pe?.bulkTransfers.delete(N.transferId),G(N,{phase:"closed"});return pe&&(pe.pendingCount--,L--,pe.pendingCount||h.delete(J)),T?.abort(),!0},Se=(N,J)=>{Z(N)&&O(N.message,J,N.scope,N.kind==="bulk"?N.transferId:void 0)},be=N=>{if(N.state.phase!=="pending")return null;let{peerId:J}=N.message;if(E>=Zw||(b.get(J)??0)>=jw)return Se(N,"too many pending receive decisions"),null;let pe=new AbortController;return N.controller=pe,E++,b.set(J,(b.get(J)??0)+1),N.kind==="inline"?N.state={phase:"deciding",data:N.state.data}:G(N,{phase:"deciding"}),pe},qe=N=>{if(N.kind==="inline")switch(N.state.phase){case"pending":case"deciding":return N.state={phase:"ready",data:N.state.data},!0;case"ready":return!0;case"closed":return!1;default:return St(N.state)}switch(N.state.phase){case"pending":case"deciding":return G(N,{phase:"queued"}),!0;case"queued":case"accepted":case"receiving":case"buffered":return!0;case"closed":return!1;default:return St(N.state)}},he=N=>{if(N.state.phase!=="queued")return;let J=h.get(N.message.peerId);!J||J.activeBulk!==null||C+N.message.size>a||(N.lastSeenAt=Date.now(),G(N,{phase:"accepted"}),V(N.message.peerId,N.transferId,jf))},oe=N=>{switch(N.state.phase){case"receiving":return N.state;case"accepted":{let J=N.message.size;try{let pe={phase:"receiving",data:new Uint8Array(J),seenChunks:new Uint8Array(Math.ceil(Math.ceil(J/N.chunkSize)/8)),offset:0};return G(N,pe),pe}catch{return Se(N,"unable to allocate receive buffer"),re(),null}}case"pending":case"deciding":case"queued":case"buffered":case"closed":return null;default:return St(N.state)}},Ae=N=>{if(N.state.phase!=="receiving")return;let{data:J}=N.state;G(N,{phase:"buffered",data:J})},Te=N=>N.kind==="inline"?N.state.phase==="ready":bu[N.state.phase].admitted,Ce=(N,J)=>{if(N.state.phase!=="pending")return Te(N);if(N.message.size>D(J))return Se(N,td),!1;let pe=N.scope?N.scope[2]:J.receiveGate;if(!pe)return J.receiver?qe(N):!1;let T=be(N);if(!T)return!1;let{peerId:x}=N.message,H=!1,ie=s1(()=>pe({byteLength:N.message.size,peerId:x,signal:T.signal,...N.message.metadata===void 0?{}:{metadata:N.message.metadata}}),se=>(H||(H=!0,W(x)),N.state.phase!=="deciding"?!1:se?qe(N):(Se(N,"payload rejected by receiver"),!1)));return typeof ie=="boolean"?ie:(ie.then(()=>re()),!1)},Ve=(N,J,pe,T)=>{let x;try{x=id(pe,N.message.format,T)}catch{Z(N),I(N.message.peerId,nd);return}Z(N),sd(J,x,N.message.peerId,N.message.metadata)},te=N=>{let J=l.get(N.message.type);if(J&&!(N.state.phase==="pending"&&!Ce(N,J))&&N.state.phase==="ready"){if(J.receiver)Ve(N,J,N.state.data,!0);else if(!N.scope){let{data:pe}=N.state,{lastSeenAt:T,message:x}=N;Z(N),Y(x,pe,!0,!0,T)}}},ae=N=>{let J=l.get(N.message.type);if(J)switch(N.state.phase){case"pending":Ce(N,J)&&J.receiver&&he(N);return;case"queued":J.receiver&&he(N);return;case"buffered":J.receiver&&Ve(N,J,N.state.data,!1);return;case"deciding":case"accepted":case"receiving":case"closed":return;default:St(N.state)}},xe=(N,J)=>{let pe=h.get(N)?.inlineQueues.get(J);for(;pe?.[0];){let T=pe[0];if(te(T),A(T))break}},re=()=>{if(R){f=!0;return}R=!0;try{do{f=!1;for(let N of m)ae(N);for(let[N,J]of h){for(let pe of J.bulkTransfers.values())pe.state.phase==="buffered"&&ae(pe);for(let pe of J.inlineQueues.keys())xe(N,pe)}}while(f)}finally{R=!1,f=!1}},ce=()=>{y||(y=setTimeout(ze,1e4),Ot(y))},ze=()=>{y=It(y);let N=Date.now(),J=!1;for(let[pe,T]of p){for(let[x,H]of T){for(;H.length>0&&N-H[0].receivedAt>1e4;)H.shift();H.length===0?T.delete(x):J=!0}T.size===0&&p.delete(pe)}J&&ce()},Y=(N,J,pe=!1,T=!1,x=Date.now())=>{let H=Date.now(),ie=p.get(N.peerId);ie||(ie=new Map,p.set(N.peerId,ie));let se=ie.get(N.type);for(se||(se=[],ie.set(N.type,se));se.length>0&&H-se[0].receivedAt>1e4;)se.shift();se.length>=Qw&&se.shift(),se.push({admitted:pe,message:N,data:T?J:J.slice(),receivedAt:x}),ce()},ye=(N,J)=>({message:N,scope:J,unbindScopeAbort:null,controller:null,lastSeenAt:Date.now(),timer:null}),ue=N=>{!A(N)||N.timer||(N.timer=p0(()=>N.lastSeenAt,()=>{Se(N,"action transfer timed out"),re()},J=>{A(N)?N.timer=J:clearTimeout(J)}))},Ee=(N,J=!1)=>{let{peerId:pe}=N.message,T=h.get(pe);if(L>=Jw||(T?.pendingCount??0)>=Kw)return O(N.message,"too many pending transfers",N.scope,N.kind==="bulk"?N.transferId:void 0),!1;if(T||(T={bulkTransfers:new Map,inlineQueues:new Map,activeBulk:null,pendingCount:0},h.set(pe,T)),T.pendingCount++,L++,N.kind==="inline"){let x=T.inlineQueues.get(N.queueKey)??[];x.push(N),T.inlineQueues.set(N.queueKey,x)}else T.bulkTransfers.set(N.transferId,N),G(N,{phase:"pending"});if(J||ue(N),N.scope){let x=N.scope[1],H=()=>{Se(N,"receive cancelled"),re()};if(x.aborted)return H(),!1;let ie=new AbortController;x.addEventListener("abort",H,{once:!0,signal:ie.signal}),N.unbindScopeAbort=()=>ie.abort()}return!0},ct=(N,J)=>{let pe=()=>!!(J.receiver||J.receiveGate);if(!pe())return;let T=Date.now();for(let x of Array.from(p.keys())){if(!pe())break;for(;pe();){let H=p.get(x),ie=H?.get(N);if(!ie||ie.length===0){H&&(H.delete(N),H.size===0&&p.delete(x));break}if(T-ie[0].receivedAt>1e4){ie.shift();continue}if(ie[0].admitted&&!J.receiver)break;let se=ie.shift();if(ie.length===0&&(H.delete(N),H.size===0&&p.delete(x)),se.message.size>D(J)){O(se.message,td);continue}if(se.admitted||J.receiver&&!J.receiveGate&&!h.get(x)?.inlineQueues.has(N)){let we;try{we=id(se.data,se.message.format,!1)}catch{H&&(H.delete(N),H.size===0&&p.delete(x)),I(x,nd);break}sd(J,we,x,se.message.metadata)}else{let we={...ye(se.message),kind:"inline",queueKey:N,state:{phase:"pending",data:se.data}};Ee(we,!0)&&(xe(x,N),ue(we))}}}},Ne=(N,J)=>{let pe=l.get(N.type);if(!pe)return J!==void 0&&V(N.peerId,J,Ca,"unregistered action"),null;let T=pe.receiveScope?.(N.peerId,N.metadata);return T===null||T?.[1].aborted?(J!==void 0&&V(N.peerId,J,Ca,"unexpected response"),null):N.size>D(pe)?(O(N,td,T,J),null):[pe,T]},lt=N=>{for(let pe of u.get(N)?.values()??[])pe.fail(_());u.delete(N),d.delete(N),p.delete(N);let J=h.get(N);if(J){for(let pe of Array.from(J.bulkTransfers.values()))Z(pe);for(let pe of Array.from(J.inlineQueues.values()))pe.slice().forEach(T=>{Z(T)})}re()},ut=(N,J)=>new Promise((pe,T)=>{let x=()=>{try{r(J)}catch(ie){T(ie)}};if(J.aborted){x();return}let H=new AbortController;J.addEventListener("abort",x,{once:!0,signal:H.signal}),N.then(pe,T).finally(()=>{H.abort()})}),q=async(N,J,pe,T,x,H,ie,se,we)=>{pe();let De=ie??N.waitForDrain(T);if(De!==!0){if(!await De)throw r(T),_n("disconnected","data channel stopped draining");pe()}se?.();try{N.sendFrame(J,x,H)}catch{let me=_();throw we?.(me),me}},Mt=async(N,J,pe,T,x,H,ie,se,we)=>{let{promise:De,resolve:me,reject:ve}=Promise.withResolvers();De.catch(Qe);let Pe=u.get(N)??new Map;if(Pe.has(T))throw Oe("action transfer id in use");u.set(N,Pe);let Ge=(Ie,Fe=!1,et)=>{if(n1(z))return;let v=!0;if(z.phase==="offering"){v=z.sent,clearTimeout(z.timer),z={phase:"failed",error:Ie,fromReceiver:Fe,didSendOffer:et??v},ve(Ie);return}z={phase:"failed",error:Ie,fromReceiver:Fe,didSendOffer:et??v}},z={phase:"offering",sent:!1,timer:p0(()=>z.phase==="offering"?z.lastSeen:0,()=>Ge(_n("timeout","action offer timed out")),Ie=>{z.phase==="offering"?z.timer=Ie:clearTimeout(Ie)}),lastSeen:Date.now()},le=()=>z,Me=()=>{if(z.phase==="failed")throw z.error;try{if(r(we),!J.isOpen)throw _()}catch(Ie){throw Ge(Ie),Ie}};Pe.set(T,{accept:()=>z.phase==="offering"&&z.sent?(clearTimeout(z.timer),z={phase:"streaming"},me(),!0):!1,fail:(Ie,Fe=!1)=>{Ge(Ie,Fe)},touch:()=>{z.phase==="offering"&&(z.lastSeen=Date.now())}});let Re=we?new AbortController:null;Re&&we&&we.addEventListener("abort",()=>{try{r(we)}catch(Ie){Ge(Ie)}},{once:!0,signal:Re.signal});try{let Ie=(J.maxBulkFrameBytes??16384)>=65536,Fe=Ie?h0:u0,et=pe;Ie&&(et=pe.slice(),et[1]=et[1]|Yw),await q(J,et,Me,we,T,!0,void 0,()=>{z.phase==="offering"&&(z.sent=!0)},v=>{Ge(v,!1,!1)}),await De;for(let v=0;v<H;v+=Fe){Me();let $=Math.min(Fe,H-v),X=d0(Zf,T,Qr+$);wu(X).setFloat64(ws,v),X.set(x instanceof Uint8Array?x.subarray(v,v+$):new Uint8Array(await x.slice(v,v+$).arrayBuffer()),Qr),await q(J,X,Me,we,T),Pe.forEach(j=>j.touch()),se?.((v+$)/H,N,ie)}Me(),le().phase==="streaming"&&(z={phase:"done"})}catch(Ie){Ge(Ie);let Fe=le();throw Fe.phase==="failed"&&Fe.didSendOffer&&!Fe.fromReceiver&&J.isOpen&&J.bufferedAmount<=f0&&U(N,J,T,Mu),Fe.phase==="failed"?Fe.error:Ie}finally{let Ie=le();Ie.phase==="offering"&&clearTimeout(Ie.timer),Re?.abort(),Pe.delete(T),!Pe.size&&u.get(N)===Pe&&u.delete(N)}},rt=(N,J,pe,T)=>{if(J.length<ws||(pe===jf||pe===Mu)&&J.length!==ws||pe===Ca&&J.length>206){I(N,ji("control"));return}let x=T.getUint32(2);if(pe===jf){let le=u.get(N);le?.get(x)?.accept()&&le.forEach(Me=>Me.touch());return}if(pe===Ca){u.get(N)?.get(x)?.fail(_n("rejected",Di(J.subarray(ws))),!0);return}if(pe===Mu){let le=h.get(N)?.bulkTransfers.get(x);le&&(Z(le),le.scope?.[3]("response cancelled by sender")),re();return}let H=J.length>=Qr?T.getFloat64(ws):NaN,ie=J.subarray(Qr),se=h.get(N)?.bulkTransfers.get(x);if(!se)return;let we=se.message.size,De=se.chunkSize;if(!bu[se.state.phase].active||!Number.isSafeInteger(H)||H<0||H>=we||H%De!==0||!ie.length||ie.length!==Math.min(De,we-H)){I(N,ji("chunk"));return}let me=oe(se);if(!me)return;let ve=H/De,Pe=ve>>>3,Ge=1<<(ve&7);if((me.seenChunks[Pe]&Ge)!==0){I(N,ji("chunk"));return}me.seenChunks[Pe]|=Ge,me.data.set(ie,H),me.offset+=ie.length;let z=Date.now();se.lastSeenAt=z;for(let le of m)le.state.phase==="queued"&&l.get(le.message.type)?.receiver&&(le.lastSeenAt=z);if(me.offset===we){let le=l.get(se.message.type);le?.receiver?Ve(se,le,me.data,!1):Ae(se),re()}else{let le=l.get(se.message.type);le&&y0(le,me.offset/we,N,se.message.metadata)}};return{makeWireAction:(N,J={})=>{let pe=!!J.sendToPending,T=!!J.receiveWhilePending,{maxPayloadBytes:x,receiveScope:H}=J,ie=c.get(N);if(ie){if(ie.sendToPending!==pe||ie.receiveWhilePending!==T||ie.maxPayloadBytes!==x||ie.receiveScope!==H)throw eu(N);return ie.action}let se=Wt(N);if(!N||N.includes("\0")||se.length>32)throw Oe("action type must be 1\u201332 non-null UTF-8 bytes");let we={...x===void 0?{}:{maxPayloadBytes:x},...H?{receiveScope:H}:{},receiver:null,receiveGate:null,onReject:null,onProgress:Qe};l.set(N,we);let De={onMessage:me=>{we.receiver=me,ct(N,we),re()},onReceive:me=>{we.receiveGate=me,me&&ct(N,we),re()},onReject:me=>{we.onReject=me},onProgress:me=>{we.onProgress=me},send:async(me,ve,Pe,Ge,z)=>{if(r(z),me===void 0)throw Oe("action data cannot be undefined");let[le,Me]=vg(me),Re=Me instanceof Uint8Array?Me.byteLength:Me.size,Ie=Pe===void 0?"":Dt(Pe),Fe=Pe===void 0?0:ma(Ie);if(Fe>16384-ed)throw Oe("action metadata is too large");let et=Qf+Fe+Re<=16384,v=et?0:S++>>>0,$=et?Qf:ed,X=new Uint8Array($+Fe+(et?Re:0));X[0]=3,X[1]=(et?Su:Ra)|le<<4,X.set(se,2);let j=wu(X);j.setUint16(34,Fe),et||(j.setUint32(36,v),j.setFloat64(40,Re)),Fe>0&&xf(Ie,X.subarray($,$+Fe)),et&&X.set(Me instanceof Uint8Array?Me:new Uint8Array(await Me.arrayBuffer()),$+Fe);let ge=ve!=null;if(!ge&&et&&!pe&&s){let We=s(X,it=>Ge?.(1,it,Pe),z);if(typeof We=="boolean"?We:await We)return}let Le=ge?[ve].flat():e(pe),Be=[...new Set(Le)];if(ge&&Be.length===0)throw _n("disconnected","target peer list must not be empty");let $e=[];for(let We of Be){let it=n(We,pe);if(!it||!it.isOpen){if(ge)throw _n("disconnected",_a(We));continue}$e.push([We,it])}let Ye=[],Je=We=>{We.catch(Qe),Ye.push(We)};for(let[We,it]of $e)if(et){r(z);let ke=d.get(We),Tt=ke?void 0:it.waitForDrain(z);if(Tt===!0){try{it.sendFrame(X)}catch{throw _()}Ge?.(1,We,Pe);continue}let gt=(async()=>{await ke,await q(it,X,()=>{if(r(z),!it.isOpen)throw _()},z,void 0,void 0,Tt),Ge?.(1,We,Pe)})(),mt=gt.catch(Qe).finally(()=>{d.get(We)===mt&&d.delete(We)});d.set(We,mt),Je(ke&&z?ut(gt,z):gt)}else Je(Mt(We,it,X,v,Me,Re,Pe,Ge,z));Ye.length>0&&await Jt(Ye)}};return c.set(N,{sendToPending:pe,receiveWhilePending:T,maxPayloadBytes:x,receiveScope:H,action:De}),De},handleData:(N,J)=>{if(J.byteLength<2||J.byteLength>65536){I(N,M);return}let pe=new Uint8Array(J);if(pe[0]!==3){I(N,"incompatible action protocol version");return}let T=pe[1]&15,x=pe[1]>>>4&3,H=pe[1]>>>6,ie=wu(pe);if(T>Mu||x>g0||H>(T===Ra?1:0)||T>Ra&&x!==e1||T!==Zf&&pe.length>16384){I(N,M);return}if(T>=Zf){rt(N,pe,T,ie);return}let se=T===Su?Qf:ed;if(pe.length<se){I(N,ji("header"));return}let we=i1(pe),De=c.get(we);if(!De&&o&&(o(we),De=c.get(we)),!t(N,!!De?.receiveWhilePending))return;let me=ie.getUint16(34),ve=se+me,Pe=T===Su?pe.length-ve:ie.getFloat64(40),Ge=T===Ra?ie.getUint32(36):0;if(!we||ve>pe.length||!Number.isSafeInteger(Pe)||Pe<0||T===Ra&&(Pe===0||ve!==pe.length)){I(N,ji("proposal"));return}let z;try{me&&(z=Rn(Di(pe.subarray(se,ve))))}catch{I(N,ji("metadata"));return}let le={peerId:N,type:we,format:x,size:Pe,metadata:z};if(T===Su){let Ie=pe.subarray(ve),Fe=Ne(le);if(!Fe)return;let[et,v]=Fe,$=v?`${we}\0${v[0]}`:we,X=!!(v?v[2]:et.receiveGate);if(et.receiver&&!X&&!h.get(N)?.inlineQueues.has($)){let ge;try{ge=id(Ie,x,!0)}catch{I(N,nd);return}sd(et,ge,N,z);return}if(!et.receiver&&!X&&!h.get(N)?.inlineQueues.has($)){Y(le,Ie);return}let j={...ye(le,v),kind:"inline",queueKey:$,state:{phase:"pending",data:Ie.slice()}};Ee(j,!0)&&(xe(N,$),ue(j));return}if(h.get(N)?.bulkTransfers.has(Ge)){I(N,"duplicate action offer");return}let Me=Ne(le,Ge);if(!Me)return;let Re={...ye(le,Me[1]),kind:"bulk",transferId:Ge,chunkSize:H===1?h0:u0,state:{phase:"closed"}};Ee(Re)&&re()},clearPeer:lt}};var r1=1e4,o1=(n,e,t=r1)=>e?.aborted?!1:n.readyState!=="open"||n.bufferedAmount<=(n.bufferedAmountLowThreshold??0)?n.readyState==="open":new Promise(i=>{let s=!1,r=null,o=new AbortController,a=()=>u(!0),c=()=>u(!1),l=d=>{n[d]("bufferedamountlow",a),n[d]("close",c),n[d]("error",c)},u=d=>{s||(s=!0,l("removeEventListener"),o.abort(),r=It(r),i(d))};if(r=setTimeout(()=>u(!1),t),Ot(r),l("addEventListener"),e?.addEventListener("abort",c,{once:!0,signal:o.signal}),n.readyState!=="open"||e?.aborted){u(!1);return}n.bufferedAmount<=(n.bufferedAmountLowThreshold??0)&&u(!0)}),v0=(n,e=40,t=150,i)=>{if(n.isDead)return i?.(),Qe;n.setHandlers({connect:Qe,data:Qe,stream:Qe,close:Qe,error:Qe});let s=n.channel;if(!s||s.readyState!=="open")return n.destroy(),i?.(),Qe;let r=typeof s.addEventListener=="function",o,a=()=>{switch(o.phase){case"done":return;case"grace-hold":It(o.graceTimer),It(o.capTimer);break;case"draining":It(o.capTimer);break;default:St(o)}o={phase:"done"},r&&(s.removeEventListener("bufferedamountlow",l),s.removeEventListener("close",a),s.removeEventListener("error",a)),n.destroy(),i?.()},c=()=>s.readyState!=="open"||typeof s.bufferedAmount!="number"||s.bufferedAmount<=0,l=()=>{o.phase==="draining"&&c()&&a()},u=setTimeout(a,Math.max(e,t));if(Ot(u),e>0){let d=setTimeout(()=>{o.phase==="grace-hold"&&(o={phase:"draining",capTimer:o.capTimer},l())},e);Ot(d),o={phase:"grace-hold",graceTimer:d,capTimer:u}}else o={phase:"draining",capTimer:u};if(r){try{s.bufferedAmountLowThreshold=0}catch{}s.addEventListener("bufferedamountlow",l),s.addEventListener("close",a),s.addEventListener("error",a)}return e<=0&&l(),a},x0=(n,e)=>({get isOpen(){let t=n.channel?.readyState;return(!e||e())&&!n.isDead&&t!=="closing"&&t!=="closed"},get bufferedAmount(){return typeof n.channel?.bufferedAmount=="number"?n.channel.bufferedAmount:0},get maxBulkFrameBytes(){let t=n.connection?.sctp?.maxMessageSize;return typeof t=="number"&&Number.isFinite(t)&&t>=65536?65536:16384},sendFrame:t=>{n.sendData(t)},waitForDrain:t=>t?.aborted||e&&!e()||n.isDead?!1:n.channel?o1(n.channel,t):!0,close:()=>n.destroy()});var S0=["offer","answer","candidate"],a1=131072,c1=64,l1=65536,u1=4096,h1=256;var f1=6e4,d1=/^[0-9A-Za-z]{20}$/,p1=/^[\w.~:!-]{1,64}$/,T0=(n,e,t)=>`${n}|${e}|${t}`,m1=(n,e)=>typeof n=="string"&&n.length>0&&n.length<=e&&p1.test(n),Ru=n=>typeof n=="string"&&d1.test(n),g1=n=>m1(n,c1),y1=n=>{if(typeof n=="string"){if(n.length>a1)return null;try{let e=Rn(n);return un(e)?e:null}catch{return null}}return un(n)?n:null},Ia=(n,e)=>typeof n[e]=="string"&&n[e]?n[e]:void 0,M0=n=>!!(n&&typeof n=="object"&&typeof n.signal=="function"&&typeof n.destroy=="function"&&typeof n.setHandlers=="function"),_1=n=>{let e=y1(n);if(!e)return null;let t=typeof n=="string",i=S0.some(s=>s in e);return"peerId"in e&&!Ru(e.peerId)||(i||e.offerId!==void 0)&&!g1(e.offerId)||S0.some(s=>{if(!(s in e))return!1;let r=e[s];return typeof r!="string"||r===""||r.length>(s==="candidate"?u1:l1)})||"peer"in e&&(t||e.peer!==void 0&&!M0(e.peer))?null:[Ia(e,"peerId")??"",Ia(e,"offer"),Ia(e,"answer"),Ia(e,"candidate"),Ia(e,"offerId"),M0(e.peer)?e.peer:void 0]},v1=n=>xa([...n.turnConfig??[],...n.rtcConfig?.iceServers??[]],/^turns?:/i),b0=n=>n==="closed"||n==="failed",cd=n=>{let{connection:e,channel:t}=n;return n.isDead||b0(e.connectionState)||b0(e.iceConnectionState)||t?.readyState==="closing"||t?.readyState==="closed"?"stale":!t||t.readyState!=="open"?"transient":"live"},x1=23333,S1=57333,w0=12,M1=7533,b1=23333,A0=n=>!n||n.phase==="exhausted",w1=n=>n?.phase==="retrying"||n?.phase==="exhausted",od=n=>{for(let e=0;e<n.length;e++){let t=n[e];t?.phase==="retrying"&&It(t.retryTimer),n[e]=void 0}n.length=0},A1=n=>{for(let e=0;e<n.length;e++){let t=n[e];if(t)switch(t.phase){case"reserved":n[e]=void 0;break;case"retrying":It(t.retryTimer),n[e]={phase:"exhausted",sendCandidate:t.sendCandidate};break;case"exhausted":break;default:St(t)}}},T1=(n,e)=>{let t=n.relaySlots[e];t&&(t.phase==="retrying"&&It(t.retryTimer),n.relaySlots[e]=void 0)},Au=(n,e)=>{n?.relaySlots[e]?.phase==="reserved"&&(n.relaySlots[e]=void 0)},Ui=(n,e,t)=>(n.outbound.phase==="advertising"||n.outbound.phase==="answered")&&(!e||n.outbound.peer===e)&&(t===void 0||n.outbound.offerId===t),ad=n=>{switch(n.outbound.phase){case"idle":return n.relaySlots.some(Boolean);case"allocating":case"advertising":case"answered":return!0;default:return St(n.outbound)}},E1=(n,e)=>{let t=0;for(let[i,s]of n)i===e||s.connection.phase==="connected"||((s.outbound.phase==="allocating"||Ui(s)&&!s.outbound.peer.isDead)&&t++,s.inbound.phase==="answering"&&!s.inbound.peer.isDead&&t++);return t},E0=n=>n.connection.phase==="disconnected"&&n.inbound.phase==="idle"&&!ad(n),ei=n=>{for(let[e,t]of n)E0(t)&&n.delete(e)},Eu=new WeakMap,Qi=n=>{n&&!n.isDead&&n.destroy()},Da=n=>{Eu.delete(n),n.inbound.phase==="answering"&&It(n.inbound.expiryTimer),n.inbound={phase:"idle"}},Tu=(n,e)=>{n.inbound.phase==="answering"&&n.inbound.peer===e&&(Da(n),n.connectedPeer!==e&&Qi(e))},R0=(n,e)=>{n.inbound.phase==="answering"&&n.inbound.peer!==e&&Qi(n.inbound.peer),Da(n),n.connection={phase:"connected",peer:e,unhealthySince:null}},ld=(n,e)=>{n?.connection.phase==="connected"&&n.connection.peer===e&&(n.connection={phase:"disconnected"})},La=n=>{if(n.connection.phase!=="connected")return;let{peer:e}=n.connection;n.connection={phase:"disconnected"},Qi(e)},Fi=n=>{switch(Eu.delete(n),od(n.relaySlots),n.outbound.phase){case"idle":case"allocating":break;case"advertising":case"answered":It(n.outbound.expiryTimer),n.outbound.peer!==n.connectedPeer&&Qi(n.outbound.peer);break;default:St(n.outbound)}n.outbound={phase:"idle"},n.didReportFailure=!1},R1=()=>({outbound:{phase:"idle"},inbound:{phase:"idle"},connection:{phase:"disconnected"},relaySlots:[],didReportFailure:!1,get offerPeer(){return Ui(this)?this.outbound.peer:null},get answeringPeer(){return this.inbound.phase==="answering"?this.inbound.peer:null},get connectedPeer(){return this.connection.phase==="connected"?this.connection.peer:null}}),eo=(n,e)=>{let t=n.get(e);if(t)return t;if(n.size>=h1){let s,r;for(let[a,c]of n){if(E0(c)){s=a;break}r===void 0&&c.connection.phase==="disconnected"&&(r=a)}let o=s??r;if(o!==void 0){let a=n.get(o);a&&(Qi(a.answeringPeer),Fi(a),Da(a)),n.delete(o)}}let i=R1();return n.set(e,i),i},C0=n=>{let{appId:e,getRoomId:t,config:i,peerStates:s,getRootTopicPlaintext:r,rootTopicP:o,selfTopicP:a,toPlain:c,toCipher:l,isLeaving:u,onError:d,checkoutOffers:h,claimLeasedOffer:p,reclaimLeasedOffer:m,encryptOffer:b,initPeer:g,connectPeer:y,disconnectPeer:S,announceIntervals:L,announceIntervalMs:E,getSelfIdNow:C,selfIdP:R,onPeerDiscovered:f,shouldConnectPeer:_}=n,M=[],A=sn(512),D=sn(512),B=new Map,I=()=>R,U=te=>ba(va(r(),te)),V=te=>E1(s,te)>=64,O=(te,ae)=>{if(u()||te.connection.phase==="connected"||te.didReportFailure)return;te.didReportFailure=!0;let xe=v1(i);d?.({code:"peer-connect-failed",peerId:ae,turnConfigured:xe,message:`could not connect to peer ${ae} after exchanging SDP; ${xe?"verify TURN server URLs and credentials":"configure TURN via turnConfig or rtcConfig.iceServers"}`,appId:e,roomId:t()})},F=(te,ae,xe)=>{let re=`${te}:${ae}`,ce=Date.now(),ze=A.get(re);ze!==void 0&&ce-ze<f1||(A.set(re,ce),d?.({code:"decrypt-failed",peerId:te,stage:ae,message:`failed to decrypt ${ae} (incorrect password or corrupted signal)`,appId:e,roomId:t(),cause:xe}))},W=(te,ae)=>{let xe=setTimeout(()=>{let re=s.get(te);!re||re.connection.phase==="connected"||re.inbound.phase!=="answering"||re.inbound.peer!==ae||(re.inbound.didSendAnswer&&O(re,te),Tu(re,ae),ei(s))},b1);return Ot(xe),xe},G=(te,ae,xe=S1)=>{let re=setTimeout(()=>{let ce=s.get(te);!ce||ce.connection.phase==="connected"||!Ui(ce,void 0,ae)||(ce.outbound.phase==="answered"&&O(ce,te),Fi(ce),ei(s))},xe);return Ot(re),re},Z=(te,ae,xe,re)=>{let ce=()=>{te.offerPeer===xe&&te.connection.phase!=="connected"&&(te.outbound.phase==="answered"&&O(te,ae),Fi(te)),S(xe,ae),ei(s)};xe.setHandlers({connect:()=>{D.delete(ae),y(xe,ae)},...re?{signal:re}:{},close:ce,error:ce})},Se=(te,ae)=>{switch(te.outbound.phase){case"advertising":return Promise.resolve([te.outbound.peer,te.outbound.offerSdp,te.outbound.offerId]);case"allocating":return te.outbound.promise;case"answered":return Promise.resolve(null);case"idle":break;default:return St(te.outbound)}if(V(ae))return Promise.resolve(null);let xe=()=>u()||te.outbound.phase!=="allocating"||te.outbound.promise!==ce,ce=(async()=>{let ze=C()??await I(),Y;try{Y=(await h(1,!1,(lt,ut)=>b(lt,ze,ut),w0))[0]}catch(lt){if(xe())return null;throw lt}if(!Y){if(xe())return null;throw Oe("failed to allocate offer peer")}let{peer:ye,offer:ue}=Y,Ee=Y.offerId||Ms(w0);if(xe())return ye.destroy(),null;let ct=[],Ne=G(ae,Ee);return te.didReportFailure=!1,te.outbound={phase:"advertising",peer:ye,offerId:Ee,offerSdp:ue,expiryTimer:Ne,bufferedCandidates:ct},Z(te,ae,ye,lt=>{if(te.connection.phase!=="connected"&&Ui(te,ye,Ee)){te.outbound.bufferedCandidates.push(lt);for(let ut of te.relaySlots)w1(ut)&&ut.sendCandidate(lt)}}),[ye,ue,Ee]})().finally(()=>{te.outbound.phase==="allocating"&&te.outbound.promise===ce&&(te.outbound={phase:"idle"})});return te.outbound={phase:"allocating",promise:ce},ce},be=(te,ae,xe,re)=>{let ce=[];Ui(te)?(It(te.outbound.expiryTimer),te.outbound.peer===xe&&te.outbound.offerId===re?(ce=te.outbound.bufferedCandidates,A1(te.relaySlots)):(od(te.relaySlots),te.connectedPeer!==te.outbound.peer&&Qi(te.outbound.peer))):od(te.relaySlots),te.outbound={phase:"answered",peer:xe,offerId:re,expiryTimer:G(ae,re,x1),bufferedCandidates:ce}},qe=async(te,ae,xe,re=0)=>{let ce=s.get(ae);if(!ce||ce.connection.phase==="connected"||ce.inbound.phase!=="idle"||ce.outbound.phase==="answered"){Au(ce,te);return}if(ce.relaySlots[te]?.phase!=="reserved")return;let ze,Y,ye;try{[ze,Y,ye]=await Jt([U(ae),Se(ce,ae),I()])}catch(q){throw Au(ce,te),ei(s),q}if(!Y){Au(ce,te);return}if(u()){Fi(ce);return}if((q=>q.connection.phase==="connected")(ce)||ce.inbound.phase!=="idle"||ce.outbound.phase!=="advertising"||ce.relaySlots[te]?.phase!=="reserved"){Au(ce,te);return}let[Ee,ct,Ne]=Y,lt=q=>{u()||ce.connection.phase==="connected"||!Ui(ce,Ee,Ne)||q.type!=="candidate"||l(q,ye,Ne).then(Mt=>{!u()&&ce.connection.phase!=="connected"&&Ui(ce,Ee,Ne)&&xe(ze,Dt({peerId:ye,offerId:Ne,candidate:Mt.sdp}))}).catch(Qe)},ut=setTimeout(()=>{if(re>=2||u()||ce.connection.phase==="connected"||ce.inbound.phase!=="idle"||ce.outbound.phase!=="advertising"||ce.outbound.peer!==Ee||ce.outbound.offerId!==Ne){let q=s.get(ae);q&&q.connection.phase!=="connected"&&(re>=2&&Ui(q,Ee,Ne)?q.relaySlots[te]={phase:"exhausted",sendCandidate:lt}:T1(q,te),ei(s));return}ce.relaySlots[te]={phase:"reserved"},qe(te,ae,xe,re+1).catch(q=>{u()||Qn("signal",q)})},re===0&&L[te]===void 0?2e3:(L[te]??E)*.9);Ot(ut),xe(ze,Dt({peerId:ye,offerId:Ne,offer:ct})),ce.relaySlots[te]={phase:"retrying",retryTimer:ut,sendCandidate:lt},ce.outbound.bufferedCandidates.forEach(lt)},he=async(te,ae,xe,re,ce,ze)=>{if(te.inbound.phase!=="answering"||te.inbound.peer.isDead||te.inbound.replay.offer!==re||te.inbound.replay.offerId!==ce)return;let{replay:Y}=te.inbound,ye=Y.lastSentAt[ae];if(ye!==void 0&&Date.now()-ye<1e3)return;Y.lastSentAt[ae]=Date.now();let ue=await U(xe);if(!u()&&te.connection.phase!=="connected"&&te.inbound.phase==="answering"&&te.inbound.replay===Y){let Ee=ct=>{ze(ue,ct)};Y.relays[ae]=Ee,Y.messages.forEach(Ee)}},oe=(te,ae,xe)=>{let re=`${te}|${xe}|${ae}`,ce=B.get(re);if(ce)return ce;let ze=c({type:"offer",sdp:ae},te,xe).catch(Y=>(F(te,"offer",Y),null)).finally(()=>{B.delete(re)});return B.set(re,ze),ze},Ae=async(te,ae,xe,re,ce)=>{if(!re)return;let ze=C()??await I();if(_&&!_(ae,"inbound"))return;let Y=s.get(ae);if(Y&&(Y.inbound.phase==="answering"||Y.outbound.phase==="answered"))return he(Y,te,ae,xe,re,ce);if(Y&&ad(Y)&&ze<ae||V(ae))return;let ye=await oe(ae,xe,re);if(!ye||u())return;let ue=eo(s,ae);if(ue.connection.phase==="connected")return;if(ue.inbound.phase==="answering"||ue.outbound.phase==="answered")return he(ue,te,ae,xe,re,ce);if(ad(ue)){if(ze<ae)return;Fi(ue)}if(V(ae)){ei(s);return}let Ee=g(!1,i),ct={offer:xe,offerId:re,messages:[],lastSentAt:[],relays:[]};ct.lastSentAt[te]=Date.now();let Ne=W(ae,Ee),lt=[];ue.didReportFailure=!1,ue.inbound={phase:"answering",peer:Ee,offerId:re,expiryTimer:Ne,didSendAnswer:!1,replay:ct};let ut=ee=>!u()&&ee.inbound.phase==="answering"&&ee.inbound.peer===Ee&&!Ee.isDead,q=()=>{ue.inbound.phase==="answering"&&ue.inbound.peer===Ee&&ue.connection.phase!=="connected"&&ue.inbound.didSendAnswer&&O(ue,ae),Tu(ue,Ee),S(Ee,ae),ei(s)};if(Ee.setHandlers({connect:()=>{D.delete(ae),y(Ee,ae)},close:q,error:q}),Ee.isDead){Tu(ue,Ee),ei(s);return}let Mt=await U(ae);if(!ut(ue)||ue.inbound.replay!==ct)return;ct.relays[te]=ee=>{ce(Mt,ee)};let rt=Promise.resolve(),ot=ee=>{rt=rt.then(async()=>{let N=await l(ee,ze,re);if(!ut(ue))return;let J=ee.type==="answer",pe=Dt({peerId:ze,offerId:re,...J?{answer:N.sdp}:{candidate:N.sdp}}),T=Date.now();if(ct.messages.push(pe),ct.relays.forEach((x,H)=>{x&&(ct.lastSentAt[H]=T,x(pe))}),J&&lt){ue.inbound.didSendAnswer=!0;let x=lt;lt=null,x.forEach(ot)}}).catch(Qe)};Ee.setHandlers({signal:ee=>{!ut(ue)||ee.type!=="answer"&&ee.type!=="candidate"||(ee.type==="candidate"&&lt?lt.push(ee):ot(ee))}}),await Ee.signal(ye)},Te=async(te,ae,xe,re)=>{if(!xe)return;let ce=s.get(te);if(!re&&!ce?.offerPeer&&!ce?.answeringPeer)return;let ze;try{ze=await c({type:ru,sdp:ae},te,xe)}catch{return}let Y=s.get(te),ye=re&&!re.isDead?re:Y&&Ui(Y,void 0,xe)?Y.outbound.peer:Y?.inbound.phase==="answering"&&Y.inbound.offerId===xe?Y.inbound.peer:null;ye&&!ye.isDead&&ye.signal(ze)},Ce=async(te,ae,xe,re)=>{if(!xe)return;if(!re){let ue=s.get(te);if(!ue||ue.outbound.phase!=="advertising"||ue.outbound.offerId!==xe||ue.outbound.peer.isDead)return}if(_&&!_(te,re?"outbound":"answer")){if(re)m(re),Qi(re);else{let ue=s.get(te);ue&&Ui(ue,void 0,xe)&&Fi(ue)}return}let ce=C()??await I(),ze;try{ze=await c({type:"answer",sdp:ae},te,xe)}catch(ue){re&&(m(re),Qi(re)),F(te,"answer",ue);return}if(re){if(!p(re)||re.isDead){Qi(re);return}let ue=eo(s,te);if(ue.connection.phase==="connected"||ue.outbound.phase==="answered"||ue.inbound.phase==="answering"&&!ue.inbound.peer.isDead&&ce>te){re.destroy();return}ue.inbound.phase==="answering"&&Tu(ue,ue.inbound.peer),Fi(ue),be(ue,te,re,xe),Z(ue,te,re),re.signal(ze);return}let Y=s.get(te);if(!Y||Y.outbound.phase!=="advertising"||Y.outbound.offerId!==xe||Y.outbound.peer.isDead)return;let ye=Y.outbound.peer;be(Y,te,ye,xe),ye.signal(ze)},Ve=(te,ae,xe,re)=>U(te).then(ce=>{!u()&&xe.connection.phase!=="connected"&&xe.inbound.phase==="idle"&&xe.outbound.phase!=="answered"&&re(ce,Dt({peerId:ae}))});return{registerSignalPeer:(te,ae)=>{M[te]=ae},handleMessage:te=>async(ae,xe,re)=>{try{if(u())return;M[te]=re;let ce=_1(xe);if(!ce)return;let[ze,Y,ye,ue,Ee,ct]=ce,Ne=C();if(!ze||Ne&&ze===Ne)return;let[lt,ut,q]=await Jt([o,a,I()]);if(ze===q||u()||ae!==lt&&ae!==ut)return;f?.(ze,te,re);let Mt=s.get(ze);if(Mt?.connection.phase==="connected"){let rt=cd(Mt.connection.peer);if(rt==="live"){Mt.connection.unhealthySince=null;return}if(rt==="stale")La(Mt);else{let ot=Date.now();if(ot-(Mt.connection.unhealthySince??=ot)<M1)return;La(Mt)}}if(!Y&&!ye&&!ue){if(_&&!_(ze,"outbound")||!s.has(ze)&&V(ze))return;let rt=eo(s,ze);if(rt.inbound.phase!=="idle"||rt.connection.phase==="connected"||rt.outbound.phase==="answered")return;if(q>=ze&&!rt.offerPeer){let ot=Eu.get(rt);ot||(ot=[],Eu.set(rt,ot));let ee=ot[te];if(ee!==void 0&&Date.now()-ee<1e3)return;ot[te]=Date.now(),await Ve(ze,q,rt,re);return}A0(rt.relaySlots[te])&&(rt.relaySlots[te]={phase:"reserved"},await qe(te,ze,re));return}if(Y){await Ae(te,ze,Y,Ee,re);return}if(ue){await Te(ze,ue,Ee,ct);return}ye&&await Ce(ze,ye,Ee,ct)}catch(ce){u()||Qn("signal",ce)}},dialPeer:te=>{Ru(te)&&I().then(ae=>{if(u()||!te||te===ae||_&&!_(te,"outbound")||!s.has(te)&&V(te))return;let xe=eo(s,te);if(xe.connection.phase==="connected"||xe.inbound.phase!=="idle"||xe.outbound.phase!=="idle"||!M.some(Boolean))return;let re=Date.now(),ce=D.get(te);if(ce&&re<ce[1])return;let ze=(ce?.[0]??0)+1;D.set(te,[ze,re+Math.min(6e4,2e3*2**(ze-1))]),M.forEach((Y,ye)=>{Y&&(ae<te?xe.outbound.phase!=="answered"&&A0(xe.relaySlots[ye])&&(xe.relaySlots[ye]={phase:"reserved"},qe(ye,te,Y).catch(ue=>{u()||Qn("signal",ue)})):Ve(te,ae,xe,Y).catch(Qe))})}).catch(ae=>{u()||Qn("signal",ae)})}}};var C1=18e4,P1=20,P0=Oe("room left while preparing offer"),I0=n=>{let e=new WeakMap,t=new Set,i=!1,s=c=>{let l=e.get(c);l?.phase==="leased"&&It(l.timer),t.delete(c),e.set(c,{phase:"closed"}),c.destroy()},r=c=>{if(i||c.isDead)return!1;let l=e.get(c);if(!l)return!0;switch(l.phase){case"leased":return It(l.timer),t.delete(c),e.set(c,{phase:"claimed"}),!0;case"claimed":return!0;case"closed":return!1;default:return St(l)}},o=c=>{e.get(c)?.phase==="leased"&&s(c)},a=(c,l,u,d=P1)=>{let h=async(p=!1)=>{if(i)throw P0;let m=n(),b=Ms(d);try{let g=await u(m,b);if(i)throw P0;if(l){let y=setTimeout(()=>{e.get(m)?.phase==="leased"&&s(m)},C1);return Ot(y),e.set(m,{phase:"leased",timer:y}),t.add(m),{peer:m,offer:g,offerId:b,claim:()=>{r(m)},reclaim:()=>o(m)}}return{peer:m,offer:g,offerId:b}}catch(g){if(m.destroy(),!p&&!i)return h(!0);throw g}};return Jt(nu(c,()=>h()))};return{checkout:a,getOffers:(c,l)=>a(c,!0,l),claimLeased:r,reclaimLeased:o,destroy:()=>{if(!i){i=!0;for(let c of Array.from(t))s(c)}}}};var I1=15e3,L1=150,D1=5e3,L0="icecandidate",D0="icegatheringstatechange",N1="iceconnectionstatechange",Cu="offer",U1="answer",F1=/out of range/i,O1=128,B1=8192,ud=(n,e)=>{let{trickleIce:t,rtcConfig:i,rtcPolyfill:s,turnConfig:r}=e,o=[...i?.iceServers??k1,...r??[]],a=new(s??RTCPeerConnection)({...i,iceServers:o}),c,l,u,d=new Set,h=t!==!1,p=[],m=null,b=new WeakMap,g=(Y,ye)=>{let ue=b.get(Y);ue||(ue=new Set,b.set(Y,ue)),ue.add(ye)},y={phase:"open"},S={phase:"idle"},L=0,E={phase:"unbound-idle"},C,R=[],f,_=[],M=null,A,D=null,B=n?new Promise(Y=>{D=Y}):void 0,I=Y=>{if(D){let ye=D;D=null,A=Y,ye(Y)}},U=()=>{y.phase==="disconnected-grace"&&(It(y.timer),y={phase:"open"})},V=()=>{y.phase!=="closed"&&(y.phase==="disconnected-grace"&&It(y.timer),y={phase:"closed"},L+=1,S={phase:"idle"},I(),E.phase==="unbound-buffering"&&(It(E.deadlineTimer),E.queue.length=0),E={phase:"closed"},C=void 0,R.length=0,f=void 0,_.length=0,p.length=0,d.forEach(Y=>Y()),l?.())},O=()=>(y.phase!=="closed"&&a.connectionState==="closed"&&V(),y.phase==="closed"),F=Y=>{if(!O()){if(Y.type===Cu){let ye=D!==null;if(I(Y),ye&&!C&&!a.remoteDescription)return}C?C(Y):R.push(Y)}},W=Y=>{if(!O()){if(C){let ye=C;C=ue=>{ye(ue),Y(ue)};return}C=Y;for(let ye of R.splice(0)){if(O()||!C)break;C(ye)}}},G=Y=>({type:Y.localDescription?.type??Cu,sdp:Y.localDescription?.sdp??""}),Z=()=>a.remoteDescription?.sdp?.match(/a=ice-ufrag:(\S+)/)?.[1]??null,Se=Y=>{if(!a.remoteDescription)return!1;let ye=(a.remoteDescription.sdp?.match(/^m=/gm)??[]).length;if(typeof Y.sdpMLineIndex=="number"&&ye>0&&Y.sdpMLineIndex>=ye)return!1;let ue=Z();return!(ue&&Y.usernameFragment&&Y.usernameFragment!==ue)},be=async Y=>{try{return await a.addIceCandidate(Y),!0}catch(ye){if(ye instanceof Error&&F1.test(ye.message)&&typeof Y.sdpMLineIndex=="number")return!1;throw ye}},qe=Y=>{O()||(p.length>=O1&&p.shift(),p.push(Y))},he=async()=>{if(O()||!a.remoteDescription||m&&(await m,O()||!a.remoteDescription)||!p.length)return;let Y=(async()=>{let ye=[];try{for(;!O()&&a.remoteDescription&&p.length>0;){let ue=Z();for(let Ee of p.splice(0)){if(O())return;ue&&Ee.usernameFragment&&Ee.usernameFragment!==ue||(!Se(Ee)||!await be(Ee))&&ye.push(Ee)}}}finally{if(!O()&&ye.length>0){let ue=p.splice(0);for(let Ee of[...ye,...ue])qe(Ee)}m=null}})();m=Y,await Y},oe=async Y=>{if(m||!Se(Y)){qe(Y);return}await be(Y)||qe(Y)},Ae=Y=>{Y.binaryType="arraybuffer",Y.bufferedAmountLowThreshold=65535;let ye=()=>{Vn("excessive pre-handler data; disconnecting peer"),Y.close(),a.close(),V()};Y.onmessage=ue=>{if(M!==Y||E.phase==="closed")return;let Ee=ue.data,ct=E.phase==="bound"?65536:17408;if(!(Ee instanceof ArrayBuffer)&&!ArrayBuffer.isView(Ee)||Ee.byteLength>ct){ye();return}switch(E.phase){case"bound":E.handler(Ee);break;case"unbound-idle":{let Ne=setTimeout(ye,1e4);Ot(Ne),E={phase:"unbound-buffering",queue:[Ee],deadlineTimer:Ne};break}case"unbound-buffering":if(E.queue.length>=64){ye();return}E.queue.push(Ee);break;default:St(E)}},Y.onopen=()=>{M===Y&&!O()&&c?.()},Y.onclose=()=>{M===Y&&V()},Y.onerror=({error:ue})=>{M!==Y||O()||ue?.errorDetail==="sctp-failure"&&(ue.sctpCauseCode===12||/^User-Initiated Abort\b/.test(ue.message))||u?.(In(ue,"data channel error"))}},Te=xa(o,/^turns?:/i),Ce=!Te&&xa(o,/^stuns?:/i),Ve=Te?/\btyp relay\b/:Ce?/\btyp (?:srflx|relay|prflx)\b/:/\btyp (?:host|srflx|relay|prflx)\b/,te=async Y=>(await new Promise(ye=>{let ue=!1,Ee=null,ct=()=>{ue||(ue=!0,It(q),It(Ee),Y.removeEventListener(D0,lt),Y.removeEventListener(L0,ut),d.delete(ct),ye())},Ne=(Mt="")=>{if(ue)return;let rt=`${Y.localDescription?.sdp??""}
${Mt}`;Ve.test(rt)&&(It(Ee),Ee=setTimeout(ct,L1),Ot(Ee))},lt=()=>{Y.iceGatheringState==="complete"||O()?ct():Ne()},ut=Mt=>{let{candidate:rt}=Mt;rt?Ne(rt.candidate):ct()},q=setTimeout(ct,I1);Ot(q),d.add(ct),Y.addEventListener(D0,lt),Y.addEventListener(L0,ut),lt()}),G(Y)),ae=()=>h?G(a):te(a),xe=async Y=>{let ye=await ae();if(!(O()||Y!==void 0&&L!==Y))return F(ye),ye};n?(M=a.createDataChannel("data"),Ae(M)):a.ondatachannel=({channel:Y})=>{M&&M!==Y&&(M.onopen=M.onclose=M.onmessage=M.onerror=null,M.close()),M=Y,Ae(Y)};let re=async()=>{if(O()||S.phase!=="idle"||a.signalingState!=="stable"){O()&&I();return}let Y=++L;S={phase:"making-offer",gen:Y};try{return await a.setLocalDescription(),O()||L!==Y?void 0:await xe(Y)}catch(ye){if(L!==Y)return;I(),u?.(In(ye,"failed to create local offer"))}finally{S.phase==="making-offer"&&S.gen===Y&&(S={phase:"idle"})}};a.onnegotiationneeded=()=>{re()},a.onicecandidate=({candidate:Y})=>{if(!h||!Y||O())return;let ye=typeof Y.toJSON=="function"?Y.toJSON():{candidate:Y.candidate,sdpMid:Y.sdpMid,sdpMLineIndex:Y.sdpMLineIndex,usernameFragment:Y.usernameFragment};F({type:ru,sdp:JSON.stringify(ye)})};let ce=()=>a.connectionState==="disconnected"||a.iceConnectionState==="disconnected",ze=()=>{if(y.phase==="closed")return;let Y=a.connectionState,ye=a.iceConnectionState;if(Y==="failed"||Y==="closed"||ye==="failed"||ye==="closed"){V();return}if(Y==="connected"||Y==="connecting"||ye==="connected"||ye==="completed"||ye==="checking"){U();return}if(ce()&&y.phase==="open"){let ue=setTimeout(()=>{y.phase==="disconnected-grace"&&(y={phase:"open"},ce()&&V())},D1);Ot(ue),y={phase:"disconnected-grace",timer:ue}}};return a.onconnectionstatechange=ze,a.addEventListener(N1,ze),a.ontrack=Y=>{let ye=Y.streams[0];ye&&!O()&&(f?f(ye):_.push(ye))},n&&queueMicrotask(()=>{!O()&&S.phase==="idle"&&a.signalingState==="stable"&&!a.localDescription&&a.onnegotiationneeded?.(new Event("negotiationneeded"))}),{connection:a,get channel(){return M},get isDead(){return O()},getOffer:async()=>{if(n)return D!==null?B:A&&!a.remoteDescription?A:a.localDescription?.type===Cu?ae():A},async signal(Y){if(!O()){if(Y.type==="candidate"){if(Y.sdp.length>B1)return;try{let ye=JSON.parse(Y.sdp);ye&&typeof ye=="object"&&await oe(ye)}catch(ye){u?.(In(ye,"failed to parse remote candidate"))}return}if(!(M?.readyState==="open"&&!Y.sdp?.includes("a=rtpmap")))try{let ye={...Y};if(Y.type===Cu){let ue=S.phase==="making-offer"||a.signalingState!=="stable"&&S.phase!=="applying-remote-answer";return ue&&n?void 0:(L+=1,S.phase==="making-offer"&&(S={phase:"idle"}),ue&&a.signalingState!=="stable"?await Jt([a.setLocalDescription({type:"rollback"}),a.setRemoteDescription(ye)]):await a.setRemoteDescription(ye),await he(),await a.setLocalDescription(),await xe())}if(Y.type===U1){S={phase:"applying-remote-answer"};try{await a.setRemoteDescription(ye),await he()}finally{S.phase==="applying-remote-answer"&&(S={phase:"idle"})}}}catch(ye){O()||u?.(In(ye,"failed to apply remote signal"))}}},sendData:Y=>{if(O()||!M||M.readyState==="closing"||M.readyState==="closed")throw Oe(Ni);M.send(Y)},destroy:()=>{U(),I(),M?.close(),a.connectionState!=="closed"&&a.close(),V()},setHandlers:Y=>{if("connect"in Y&&(c=Y.connect),"close"in Y&&(l=Y.close),"error"in Y&&(u=Y.error),"data"in Y&&E.phase!=="closed"){let ye=Y.data;if(ye){let ue=[];E.phase==="unbound-buffering"&&(It(E.deadlineTimer),ue=E.queue.splice(0)),E={phase:"bound",handler:ye};for(let Ee of ue){if(E.phase!=="bound")break;E.handler(Ee)}}else E.phase==="unbound-buffering"&&It(E.deadlineTimer),E={phase:"unbound-idle"}}if(Y.signal&&W(Y.signal),"stream"in Y&&!O()&&(f=Y.stream,f))for(let ye of _.splice(0)){if(O()||!f)break;f(ye)}},addStream:Y=>{Y.getTracks().forEach(ye=>{let ue=a.addTrack(ye,Y);ue&&g(Y,ue)})},removeStream:Y=>{let ye=b.get(Y);if(ye){b.delete(Y),ye.forEach(Ee=>a.removeTrack(Ee));return}let ue=Y.getTracks();a.getSenders().forEach(Ee=>{Ee.track&&ue.includes(Ee.track)&&a.removeTrack(Ee)})},addTrack:(Y,ye)=>{let ue=a.addTrack(Y,ye);ue&&ye&&g(ye,ue)},removeTrack:(Y,ye)=>{let ue=a.getSenders().find(Ee=>Ee.track===Y);ue&&(ye&&b.get(ye)?.delete(ue),a.removeTrack(ue))},replaceTrack:(Y,ye)=>{let ue=a.getSenders().find(Ee=>Ee.track===Y);if(ue)return ue.replaceTrack(ye)}}},k1=[...nu(3,(n,e)=>`stun:stun${e||""}.l.google.com:19302`),"stun:stun.cloudflare.com:3478"].map(n=>({urls:n}));var z1=64,Pu="request failed",N0=n=>un(n)&&typeof n.r=="string"?n:null,hd=n=>{let e=N0(n);return e?[e.r,Object.hasOwn(e,"m")?e.m:void 0]:null},V1=n=>{let e=N0(n);return e?[e.r,typeof e.e=="string"?e.e:void 0]:null},to=(n,e)=>e===void 0?n:{...n,metadata:e},G1=(n,e)=>n?{[Ql]:n,...e===void 0?{}:{m:e}}:e,fd=n=>{if(un(n)&&Ql in n){let e=n[Ql];return[cu(e)?e:void 0,Object.hasOwn(n,"m")?n.m:void 0]}return[void 0,n]},H1=n=>{if(n===void 0)return[];let e=[n].flat().filter(Boolean);if(e.length===0)throw Oe("action roles must contain at least one non-empty role name");return[...new Set(e)].sort()},W1=(n,e)=>n.length===e.length&&n.every((t,i)=>t===e[i]),U0=n=>{let e=n.getTransport,t=C=>n.getPeerUserId?n.getPeerUserId(C):C,i=C=>n.getPeerRoles?[...n.getPeerRoles(C)]:[],s=C=>!!e(C,!1)?.isOpen,r=Object.create(null),o=new Map,a=new Map,c=new Map,{makeWireAction:l,handleData:u,clearPeer:d}=_0({resolveTransport:e,getPeerIds:n.getPeerIds,canReceiveFromPeer:n.canReceiveFromPeer,onPeerError:n.onPeerError,...n.broadcastInline?{broadcastInline:n.broadcastInline}:{},...n.onUnknownType?{onUnknownType:n.onUnknownType}:{},...n.maxReceiveBytes===void 0?{}:{maxReceiveBytes:n.maxReceiveBytes}}),h=(C,R)=>C?(f,_)=>{let M=C(f,to({peerId:_,userId:t(_)},R));M&&typeof M.then=="function"&&Promise.resolve(M).catch(A=>Qn("progress handler",A))}:void 0,p=(C,R={})=>{let f=C.startsWith("@_")?C:`@_${C}`,_=!!R.sendToPending,M=l(f,R),A=o.get(f);if(A)return A;let[D,B,,I]=jn("progress handler"),[U,V]=jn("internal action handler",G=>{M.onMessage(G?(Z,Se,be)=>{V(Z,to({peerId:Se,userId:t(Se)},be))}:null)}),[O,F]=jl("onReceive",G=>{M.onReceive(G?Z=>G(to({peerId:Z.peerId,userId:t(Z.peerId),byteLength:Z.byteLength,signal:Z.signal},Z.metadata)):null)});M.onProgress((G,Z,Se)=>{I()&&B(G,to({peerId:Z,userId:t(Z)},Se))});let W=Ki({send:(G,Z={})=>M.send(G,n.resolveSendTarget?n.resolveSendTarget(Z.target,_):Z.target,Z.metadata,h(Z.onProgress,Z.metadata),Z.signal),onMessage:(G,Z)=>U(G,Z),onReceiveProgress:(G,Z)=>D(G,Z),onReceive:(G,Z)=>O(G??F(),Z)},["onMessage","onReceive","onReceiveProgress"]);return o.set(f,W),W},m=C=>{let R=C.state;switch(R.phase){case"done":return!1;case"preparing":return C.state={phase:"done"},a.delete(C.requestId),R.controller.abort(),!0;case"active":return C.state={phase:"done"},It(R.timer),a.delete(C.requestId),R.controller.abort(),!0;default:return St(R)}},b=C=>C.state.phase==="done",g=(C,R)=>{if(C.state.phase!=="preparing")return!1;let f=null;return R!==void 0&&(f=setTimeout(()=>{C.state.phase==="active"&&C.reject(_n("timeout","request timed out"))},R),Ot(f)),C.state={phase:"active",controller:C.state.controller,timer:f},!0},y=(C,R)=>{d(C);let f=c.get(C);f&&(c.delete(C),f.forEach(M=>M.abort()));let _=_n("disconnected",yn(R,Ni));for(let M of Array.from(a.values()))if(M.peerId===C)switch(M.state.phase){case"preparing":case"active":M.reject(_);break;case"done":break;default:St(M.state)}},S=(C,R)=>{let f=V1(R),_=f?a.get(f[0]):void 0;return f&&_&&_.state.phase==="active"&&_.peerId===C?[f,_]:null},L=l("@_response",{receiveScope:(C,R)=>{let f=S(C,R);if(!f)return null;let[_,M]=f;if(M.state.phase!=="active")return null;let A=_[1]===void 0?M.getReceive():null;return[_[0],M.state.controller.signal,A?D=>A({byteLength:D.byteLength,peerId:D.peerId,userId:t(D.peerId),kind:"response",signal:D.signal,roles:i(D.peerId)}):null,D=>{M.reject(_n("rejected",D))}]}});L.onProgress((C,R,f)=>{let _=S(R,f);_&&_[0][1]===void 0&&_[1].emitReceiveProgress(C,{peerId:R,userId:t(R)})}),L.onMessage((C,R,f)=>{let _=S(R,f);if(!_)return;let[M,A]=_;M[1]!==void 0?A.reject(_n("rejected",M[1])):A.resolve(C)});let E=(C,R,f)=>{if(!f&&C.startsWith("@_"))throw Oe(`action namespace "${C}" is reserved for internal protocol use`);if(R&&("onMessage"in R||"onRequest"in R||"onReceive"in R||"onReceiveProgress"in R))throw Oe("makeAction config does not accept event handlers; subscribe via action.on*(fn)");let _=R?.kind??"message",M=H1(R?.roles),A=M.length>0,D=r[C];if(D){if(D.kind!==_||D.internal!==f||!W1(D.requiredRoles,M))throw eu(C);return D.action}A&&n.registerActionAuthority?.(C,M);let B=l(C),[I,U,V,O]=jn("progress handler"),F=re=>fd(_==="request"?hd(re)?.[1]:re),W=re=>(n.resolveRequestTarget?n.resolveRequestTarget(re,!1):re)??re,G=(re,ce)=>to({peerId:re,userId:t(re),roles:i(re)},ce),Z=(re,ce)=>({...G(re.peerId,ce),byteLength:re.byteLength,signal:re.signal,kind:_}),Se=()=>{if(!qe()&&!A){B.onReceive(null);return}B.onReceive(re=>{let[ce,ze]=F(re.metadata);if(!A){let ue=qe();return ue?ue(Z(re,ze)):!0}if(!n.authorizePeerAction)return!1;let Y=n.authorizePeerAction(re.peerId,M,ce),ye=ue=>{if(!ue)return!1;let Ee=qe();return Ee?Ee(Z(re,ze)):!0};return typeof Y=="boolean"?ye(Y):Y.then(ye,()=>!1)})},[be,qe,he]=jl("onReceive",()=>Se());Se(),B.onProgress((re,ce,ze)=>{if(O()){let[,Y]=F(ze);U(re,to({peerId:ce,userId:t(ce)},Y))}});let oe=async re=>{if(!A)return re;if(!n.getLocalActionCert)throw Oe(`${Zi} for action "${C}": requires [${M.join(", ")}]`);let ce=await n.getLocalActionCert(M,C);return G1(ce,re)};if(_==="message"){let re=(ue,Ee,ct)=>{if(A&&(!n.authorizePeerAction||n.authorizePeerAction(Ee,M)!==!0))return;let[,Ne]=fd(ct);ze(ue,G(Ee,Ne))},[ce,ze,Y]=jn("action handler",ue=>B.onMessage(ue?re:null)),ye=Ki({send:async(ue,Ee={})=>{Pa(Ee.signal);let ct=A?await oe(Ee.metadata):Ee.metadata;await B.send(ue,n.resolveSendTarget?n.resolveSendTarget(Ee.target,!1):Ee.target,ct,h(Ee.onProgress,Ee.metadata),Ee.signal)},onMessage:(ue,Ee)=>ce(ue,Ee),onReceive:(ue,Ee)=>be(ue,Ee),onReceiveProgress:(ue,Ee)=>I(ue,Ee)},["onMessage","onReceive","onReceiveProgress"]);return r[C]={kind:_,requiredRoles:M,action:ye,internal:f,clear:()=>{Y(),he(),V()}},ye}B.onReject((re,ce,ze)=>{let Y=hd(ce);Y&&L.send(null,re,{r:Y[0],e:ze}).catch(Qe)});let Ae=(re,ce,ze)=>{let Y=hd(ze);if(!Y)return;let ye=Y[0],ue=c.get(ce);if((ue?.size??0)>=z1){L.send(null,ce,{r:ye,e:"too many concurrent requests"}).catch(Qe);return}let Ee=new AbortController;ue||(ue=new Set,c.set(ce,ue)),ue.add(Ee),(async()=>{if(A&&(!n.authorizePeerAction||await n.authorizePeerAction(ce,M)!==!0))throw Oe(`${Zi} for request`);let Ne=Ce();if(!Ne)throw Oe("no active request handler");let[,lt]=fd(Y[1]),ut=await Ne(re,{...G(ce,lt),signal:Ee.signal});if(ut===void 0)throw Oe("request handler returned undefined");return ut})().then(Ne=>Ee.signal.aborted?void 0:L.send(Ne,ce,{r:ye},void 0,Ee.signal),Ne=>Ee.signal.aborted?void 0:L.send(null,ce,{r:ye,e:yn(Ne,Pu).slice(0,512)},void 0,Ee.signal)).catch(Qe).finally(()=>{let Ne=c.get(ce);Ne?.delete(Ee),Ne&&!Ne.size&&c.delete(ce),Ee.abort()})},[Te,Ce,Ve]=jl("onRequest",re=>B.onMessage(re?Ae:null)),te=async(re,ce,ze,Y)=>{let{metadata:ye,onProgress:ue,signal:Ee,timeoutMs:ct}=Y;if(Pa(Ee),!s(ce))throw _n("disconnected",_a(ze));let Ne=crypto.randomUUID(),lt=new AbortController,{promise:ut,resolve:q,reject:Mt}=Promise.withResolvers();ut.catch(Qe);let rt={requestId:Ne,peerId:ce,state:{phase:"preparing",controller:lt},getReceive:qe,emitReceiveProgress:U,resolve:ee=>{m(rt)&&q(ee)},reject:ee=>{m(rt)&&Mt(ee)}};if(a.set(Ne,rt),Ee){let ee=()=>{rt.reject(_n("aborted",ga))};Ee.aborted?ee():Ee.addEventListener("abort",ee,{once:!0,signal:lt.signal})}if(b(rt))return await ut;let ot=ye;if(A){try{ot=await oe(ye)}catch(ee){return rt.reject(In(ee,Pu)),await ut}if(b(rt))return await ut;if(!s(ce))return rt.reject(_n("disconnected",_a(ze))),await ut}if(!g(rt,ct))return await ut;try{let ee=Ee?AbortSignal.any([lt.signal,Ee]):lt.signal;return B.send(re,ce,ot===void 0?{r:Ne}:{r:Ne,m:ot},h(ue,ye),ee).catch(N=>{rt.reject(In(N,Pu))}),await ut}finally{rt.reject(_n("aborted",ga))}},xe=Ki({request:(re,ce)=>{let{target:ze,...Y}=ce;return te(re,W(ze),ze,Y)},requestMany:async(re,ce)=>{let{targets:ze,onResult:Y,...ye}=ce;return Pa(ye.signal),Jt(ze.map(async ue=>{let Ee=W(ue),ct={peerId:Ee,userId:t(Ee)||ue},Ne;try{Ne={...ct,status:"fulfilled",value:await te(re,Ee,ue,ye)}}catch(lt){let ut=In(lt,Pu);if(ut.kind==="aborted"||!ut.kind)throw ut;Ne=ut.kind==="timeout"||ut.kind==="disconnected"?{...ct,status:ut.kind}:{...ct,status:"rejected",error:ut}}return Y?.(Ne),Ne}))},onRequest:(re,ce)=>Te(re,ce),onReceive:(re,ce)=>be(re,ce),onReceiveProgress:(re,ce)=>I(re,ce)},["onRequest","onReceive","onReceiveProgress"]);return r[C]={kind:_,requiredRoles:M,action:xe,internal:f,clear:()=>{Ve(),he(),V()}},xe};return{makeAction:((C,R)=>E(C,R,!1)),makeInternalAction:p,makeInternalRequestAction:C=>{let R=C.startsWith("@_")?C:`@_${C}`;return E(R,{kind:"request"},!0)},handleData:u,clearPeer:y,clearListeners:()=>{pg(r).forEach(C=>{C.internal||C.clear()})}}};var qs=Oe("peer identity verification failed"),Iu=Oe("peer disconnected during handshake"),F0=1e4,X1=16,Du=`__${Zn}_id`,q1=mn("id-hs",2),O0=n=>{if(!n||typeof n!="string")return[];let e=n.matchAll(/^a=fingerprint:([^\r\n]+)$/gm),t=new Set;for(let i of e){let s=i[1]?.trim().toLowerCase();s&&t.add(s)}return[...t].sort()},Y1=async(n,e,t,i,s=[])=>{if(!n||typeof n!="object")throw qs;let r=n;if(r[Du]!==e||typeof r.n!="string"||r.n.length<16||!Array.isArray(r.dtls)||!gn(r.uid)||typeof r.pk!="string"||typeof r.uk!="string"||e===2&&(typeof r.ps!="string"||typeof r.us!="string"))throw qs;let o=r.dtls.filter(d=>typeof d=="string");if(i.length>0&&i.join(",")!==o.join(",")||s.length>0&&o.length===0)throw Oe("DTLS fingerprint mismatch");let a=Aa(r.pk),c=Aa(r.uk);if(!a||!c)throw qs;let[l,u]=await Jt([Gg(t,a),Bf(r.uid,c)]);if(!l||!u)throw qs;return[r.n,o,r.uid,a,c,typeof r.ps=="string"?r.ps:void 0,typeof r.us=="string"?r.us:void 0]},B0=async(n,e,t,i,s)=>{let[r,o]=await Jt([Kr(hi(e),n,i),Kr(hi(t),n,s)]);if(!r||!o)throw qs},z0=n=>{let{endpointIdentityP:e,appId:t,roomId:i,getUserIdentity:s,onVerified:r}=n,o=async(l,u)=>{let d=await e,[h,p]=await Jt([d.sign(l),u.sign(l)]);return{ps:Cn(h),us:Cn(new Uint8Array(p))}},a=(l,u,d,h,p,m,b,g,y)=>Wt(Dt([q1,t,l,u,d,h,p,m,b,g,y]));return{run:async(l,u,d,h,p)=>{let[m,b,g]=await Jt([i,s(),e]),y=g.peerId,S=p??n.getPeerHandle?.(l),L=O0(S?.connection?.localDescription?.sdp),E=O0(S?.connection?.remoteDescription?.sdp);if(S?.connection&&(!L.length||!E.length))throw Oe("DTLS fingerprint missing");let C=(Z,Se,be)=>u({[Du]:Z,n:Se,dtls:L,uid:b.userId,pk:$r(g.signPubJwk),uk:$r(b.signPubJwk),...be}),R=(Z,Se)=>Y1(Z,Se,l,E,L),f=Z=>E.length>0?E:Z,_=(Z,Se,be)=>({userId:Z,peerPubKey:Se,userPubKey:be});if(h){let Z=crypto.randomUUID();await C(1,Z);let{data:Se}=await d(),[be,qe,he,oe,Ae,Te,Ce]=await R(Se,2),Ve=a(m,y,l,Z,be,L,f(qe),b.userId,he);await B0(Ve,Te,Ce,oe,Ae);let te=await o(Ve,b),ae=()=>u({[Du]:3,...te}),xe=_(he,oe,Ae);try{r?.(l,xe,S)}catch(re){throw re===Gn&&await ae(),re}return await ae(),xe}let{data:M}=await d(),[A,D,B,I,U]=await R(M,1),V=crypto.randomUUID(),O=a(m,l,y,A,V,f(D),L,B,b.userId);await C(2,V,await o(O,b));let{data:F}=await d();if(!F||typeof F!="object")throw qs;let W=F;if(W[Du]!==3||typeof W.ps!="string"||typeof W.us!="string")throw qs;await B0(O,W.ps,W.us,I,U);let G=_(B,I,U);return r?.(l,G,S),G}}},k0=(n,e)=>{n.messages.length=0;for(let[,t]of n.waiters.splice(0))t(e)},Lu=n=>{"timer"in n&&It(n.timer)},V0=n=>{let{selfIdP:e,onPeerHandshake:t,onHandshakeError:i,deferResponderReady:s,sendHandshakeData:r,sendHandshakeReady:o,onLocalHandshakePassed:a,acquireAdmissionSlot:c,beforeSendHandshakeReady:l,onActivate:u,onFailure:d}=n,h=new Map,p=(S,L)=>{let E=h.get(S);if(!(!E||E.phase==="active"||L&&E.peer!==L))return E},m=(S,L)=>{Lu(L),h.set(S,{phase:"active",peer:L.peer}),u(S,L.peer)},b=(S,L,E)=>{let C=h.get(S);!C||C.peer!==L||(Lu(C),i?.(S,E),d(S,L,E))},g=(S,L,E,C)=>{if(!c(S,L))return;let R=p(S,L);if(!R)return;let f=C||R.phase==="awaiting-remote-ready"||"remoteReady"in R&&R.remoteReady;h.set(S,{phase:"preparing-ready",peer:L,timer:E,remoteReady:f});let _=A=>{let D=h.get(S);if(!D||D.phase!=="preparing-ready"||D.peer!==L)return;let B=D.remoteReady;B?(Lu(D),h.set(S,{phase:"active",peer:L})):h.set(S,{phase:"awaiting-peer-ready",peer:L,timer:D.timer}),o(A||"",S).catch(I=>b(S,L,Oe(`handshake ready send failed: ${yn(I,"send failed")}`))),B&&u(S,L)},M;try{M=l(S,L)}catch{M=void 0}if(M){M.then(_,()=>_());return}_()},y=(S,L)=>{let E=h.get(S);E&&(Lu(E),"queue"in E&&k0(E.queue,L),h.delete(S))};return{addPeer:(S,L)=>{h.has(S)&&y(S,Iu),h.set(S,{phase:"added",peer:L,queue:{messages:[],waiters:[]},remoteReady:!1})},clearPeer:y,canReceiveFromPeer:(S,L)=>{let E=h.get(S);return!!(E&&(E.phase==="active"||L))},start:(S,L)=>{let E=h.get(S);if(!E||E.phase!=="added"||E.peer!==L)return;let C=setTimeout(()=>b(S,L,Oe(`handshake timed out after ${F0}ms`)),F0);Ot(C),h.set(S,{phase:"running-steps",peer:L,timer:C,role:"resolving",queue:E.queue,remoteReady:E.remoteReady});let R=async(_,M)=>{if(h.get(S)?.peer!==L)throw Iu;await r(_,S,M)},f=()=>new Promise((_,M)=>{let A=h.get(S);if(!A||A.peer!==L||A.phase!=="running-steps"){M(Iu);return}let D=A.queue.messages.shift();if(D){_(D);return}A.queue.waiters.push([_,M])});e.then(_=>{let M=_<S,A=h.get(S);return A?.phase==="running-steps"&&A.peer===L&&h.set(S,{...A,role:M?"initiator":"responder"}),t(S,R,f,M,L)}).then(()=>{let _=h.get(S);if(!_||_.phase!=="running-steps"||_.peer!==L||(k0(_.queue,Iu),!a(S,L)))return;let M=h.get(S);if(!(!M||M.phase!=="running-steps"||M.peer!==L)){if(s&&M.role==="responder"&&!M.remoteReady){h.set(S,{phase:"awaiting-remote-ready",peer:L,timer:M.timer});return}g(S,L,M.timer,M.remoteReady)}}).catch(_=>b(S,L,In(_,"handshake failed")))},receiveData:(S,L,E)=>{let C=h.get(L);if(!C||!("queue"in C))return;let R=E===void 0?{data:S}:{data:S,metadata:E},f=C.queue.waiters.shift();if(f){f[0](R);return}if(C.queue.messages.length>=X1){b(L,C.peer,Oe("too many pending handshake messages"));return}C.queue.messages.push(R)},receiveReady:S=>{let L=h.get(S);if(!(!L||L.phase==="active"))switch(L.phase){case"added":case"running-steps":case"preparing-ready":h.set(S,{...L,remoteReady:!0});return;case"awaiting-remote-ready":g(S,L.peer,L.timer,!0);return;case"awaiting-peer-ready":m(S,L);return;default:St(L)}},getPeer:S=>h.get(S)?.peer}};var G0=n=>n?.phase==="waiting"||n?.phase==="active",$1=n=>{if(!un(n)||typeof n.k!="string")return null;let e=n.t,t=Object.hasOwn(n,"m");return{key:n.k,streamId:typeof n.s=="string"?n.s:void 0,expectedTrackCount:typeof e=="number"&&Number.isInteger(e)&&e>=0?e:void 0,hasMetadata:t,metadata:t?n.m:void 0}},As=n=>n?.getTracks?.()??[],H0=n=>typeof n.id=="string"?n.id:void 0,dd=(n,e)=>n!==void 0&&n>0&&e.length<n,Na=(n,e,t,i)=>{typeof n.addEventListener=="function"&&typeof n.removeEventListener=="function"&&(n.addEventListener(e,t),i.push(()=>{n.removeEventListener?.(e,t)}))},W0=()=>{let n=new WeakMap;return e=>{let t=n.get(e);return t||(t=crypto.randomUUID(),n.set(e,t)),t}},J1=()=>{let n=new Map,e=new Map,t=new WeakMap;return{getStreamKey:W0(),rememberRemoteStream:(i,s,r)=>{let o=t.get(s);o!==void 0&&n.get(o)===s&&n.delete(o),t.set(s,i),n.set(i,s),r&&e.set(r,s)},getRemoteStream:(i,s)=>n.get(i)??(s?e.get(s):void 0),hasRemoteMedia:()=>n.size>0,clearRemote:()=>{n.clear(),e.clear()}}},K1=(n,e)=>{for(let[t,i]of n.streams)if(i.phase==="waiting"&&(!e||t.id===e))return t},Z1=n=>{let e=0;for(let t of n.streams.values())t.phase==="waiting"&&e++;return e},X0=({iterate:n,isActive:e,preparePeer:t,getPeerUserId:i,onPeerError:s,onPeerMediaPinChange:r})=>{let o=new Map,a=new Map,[c,l,u]=jn("peer stream handler"),d=W0(),h=new WeakMap,p=new WeakMap,m=new WeakMap,b=0,g=O=>{let F=o.get(O);return F||(F={identityCache:J1(),metaQueue:[],streams:new Map},o.set(O,F)),F},y=O=>{let F=a.get(O);return F||(F={streams:new Map},a.set(O,F)),F},S=O=>{let F=o.get(O);if(!F)return!1;for(let W of F.streams.values())if(W.phase==="active")return!0;return!1},L=O=>!!a.get(O)?.streams.size,E=O=>{r?.(O,S(O)||L(O))},C=async(O,F)=>{let W=F??(t?await t(O):void 0);if(!W)throw Vr;return W},R=O=>{let F=O,W=new Set;for(;!W.has(F);){let G=m.get(F);if(!G)break;W.add(F),F=G}return F},f=O=>{let F=As(O),W=p.get(O);if(W)for(let G of F)W.has(G)||m.delete(G);return p.set(O,new Set(F)),F.map(R)},_=(O,F)=>{if("active"in O&&O.active===!1)return!1;let W=O.getTracks?.();return W?F&&W.length===0?!1:W.length===0||!W.every(G=>G?.readyState==="ended"):!0},M=(O,F,W,G)=>{F.streams.get(W)===G&&(G.cleanup(),F.streams.set(W,{phase:"inactive",key:G.key}),E(O))},A=O=>{for(let[F,W]of Array.from(O.streams.entries()))switch(W.phase){case"waiting":W.cleanup(),O.streams.delete(F);break;case"active":W.cleanup(),O.streams.set(F,{phase:"inactive",key:W.key});break;case"inactive":break;default:St(W)}},D=(O,F,W)=>{let G=i?i(O):O;return F&&W!==void 0?{peerId:O,userId:G,metadata:W}:{peerId:O,userId:G}},B=(O,F)=>{if(!O.metaQueue.length)return null;let W=H0(F),G=W?O.metaQueue.findIndex(Se=>!Se.streamId||Se.streamId===W):0;if(G<0)return null;let Z=O.metaQueue[G];return dd(Z.expectedTrackCount,As(F))?null:(O.metaQueue.splice(G,1),Z)},I=(O,F)=>{if(!e(O))return!1;let W=o.get(O);if(!W)return!1;let G=B(W,F);return G?(V(O,W,G.key,F,G.hasMetadata,G.metadata),!0):!1},U=(O,F,W)=>{let G=F.streams.get(W);if(G0(G)||Z1(F)>=64)return;let Z=[];Na(W,"addtrack",()=>{I(O,W)},Z),F.streams.set(W,{phase:"waiting",cleanup:()=>{for(;Z.length>0;)Z.pop()()}})},V=(O,F,W,G,Z,Se)=>{if(!e(O))return;F.identityCache.rememberRemoteStream(W,G,H0(G));let be=F.streams.get(G);G0(be)&&be.cleanup();let qe=As(G),he=!!(be?.phase==="active"&&be.hadTracks||qe.length>0);if(!_(G,he)){F.streams.set(G,{phase:"inactive",key:W}),be?.phase==="active"&&E(O);return}let oe=Z&&Se!==void 0?`m:${Dt(Se)}`:"",Ae=be?.phase==="active"?be.emittedSig:void 0,Te=[],Ce=new Set,te={phase:"active",key:W,hasMetadata:Z,metadata:Se,emittedSig:oe,hadTracks:he,cleanup:()=>{for(;Te.length>0;)Te.pop()()}},ae=()=>{_(G,he)||M(O,F,G,te)},xe=ce=>{!ce||Ce.has(ce)||(Ce.add(ce),he||(he=!0,F.streams.get(G)===te&&(te={...te,hadTracks:!0},F.streams.set(G,te))),Na(ce,"ended",ae,Te))},re=()=>{if(F.streams.get(G)===te){for(let ce of As(G))xe(ce);I(O,G)||ae()}};Na(G,"removetrack",ae,Te),Na(G,"inactive",ae,Te),Na(G,"addtrack",re,Te);for(let ce of qe)xe(ce);te={...te,hadTracks:he},F.streams.set(G,te),E(O),Ae!==oe&&l(G,D(O,Z,Se))};return{addStream:async(O,F,W)=>{let G=d(O),Z=Object.hasOwn(F,"metadata")?(h.set(O,F.metadata),F.metadata):h.get(O),Se=f(O);await Jt(n(F.target,async(be,qe)=>{let he=++b,oe=y(be),Ae=oe.streams.get(O);oe.streams.set(O,Ae?.phase==="synced"?{phase:"synced",syncGen:he,appliedTracks:Ae.appliedTracks}:{phase:"syncing-initial",syncGen:he}),E(be);let Te=()=>{let xe=a.get(be),re=xe?.streams.get(O);re?.syncGen===he&&re.phase==="syncing-initial"&&(xe.streams.delete(O),xe.streams.size||a.delete(be),E(be))},Ce;try{Ce=await C(be,qe)}catch(xe){throw Te(),xe}if(a.get(be)?.streams.get(O)?.syncGen!==he)return;try{await W({k:G,s:O.id,...Se.length>0?{t:Se.length}:{},...Z===void 0?{}:{m:Z}},{target:be})}catch(xe){throw Te(),xe}let Ve=a.get(be)?.streams.get(O);if(!Ve||Ve.syncGen!==he)return;let te=As(O),ae=te.map(R);switch(Ve.phase){case"syncing-initial":a.get(be)?.streams.set(O,{phase:"synced",syncGen:he,appliedTracks:new Set(ae)}),ae.length!==te.length||ae.some((xe,re)=>xe!==te[re])?ae.forEach(xe=>Ce.addTrack(xe,O)):Ce.addStream(O);return;case"synced":{let xe=new Set(ae);for(let re of Ve.appliedTracks.difference(xe))Ce.removeTrack(re,O),Ve.appliedTracks.delete(re);for(let re of xe.difference(Ve.appliedTracks))Ce.addTrack(re,O),Ve.appliedTracks.add(re);return}default:St(Ve)}}))},removeStream:(O,F)=>{F||(h.delete(O),p.delete(O)),n(F,(W,G)=>{let Z=a.get(W),Se=Z?.streams.get(O);if(Z&&(Z.streams.delete(O),Z.streams.size||a.delete(W)),E(W),!(!G||Se?.phase==="syncing-initial")&&(G.removeStream(O),Se?.phase==="synced"))for(let be of Se.appliedTracks.difference(new Set(As(O))))G.removeTrack(be,O)})},replaceTrack:async(O,F,W)=>{m.set(O,F),m.delete(F),await Jt(n(W,async(G,Z)=>{let Se=a.get(G),be=!1;if(Se)for(let[qe,he]of Se.streams.entries())he.phase==="synced"&&he.appliedTracks.has(O)?(he.appliedTracks.delete(O),he.appliedTracks.add(F),be=!0):he.phase==="syncing-initial"&&As(qe).some(oe=>oe===O||R(oe)===F)&&(be=!0);!be&&!Z||await(await C(G,Z)).replaceTrack(O,F)}))},receiveStreamMeta:(O,F)=>{if(!e(F))return;let W=$1(O);if(!W)return;let G=g(F),Z=K1(G,W.streamId),Se=Z??G.identityCache.getRemoteStream(W.key,W.streamId),be=As(Se);if(Se&&(Z!==void 0||be.length>0)&&!dd(W.expectedTrackCount,be)){let he=G.metaQueue.findIndex(oe=>oe.key===W.key);he>=0&&G.metaQueue.splice(he,1),V(F,G,W.key,Se,W.hasMetadata,W.metadata);return}Se&&dd(W.expectedTrackCount,be)&&U(F,G,Se);let qe=G.metaQueue.findIndex(he=>he.key===W.key);if(qe>=0){G.metaQueue[qe]=W;return}if(G.metaQueue.length>=64){Vn("too many pending stream metadata messages"),s(F,Oe("too many pending media metadata messages"));return}G.metaQueue.push(W)},receiveRemoteStream:(O,F)=>{if(!e(O))return;let W=g(O),G=B(W,F);if(G){V(O,W,G.key,F,G.hasMetadata,G.metadata);return}U(O,W,F)},clearPeer:O=>{let F=o.get(O);F&&(A(F),o.delete(O)),a.delete(O),r?.(O,!1)},clearListeners:()=>{u();for(let[O,F]of o)A(F),E(O)},onPeerStream:(O,F)=>c(O,F,()=>{let W=[];for(let[G,Z]of o){if(!e(G)){A(Z),E(G);continue}for(let[Se,be]of Array.from(Z.streams.entries()))if(be.phase==="active"){if(!_(Se,be.hadTracks)){M(G,Z,Se,be);continue}W.push([Se,D(G,be.hasMetadata,be.metadata)])}}return W})}};var j1=16384,Ou=65536;var pd=65536,q0=40,Q1=60,eA=120,Ua=1024,tA=16,nA=184320,iA=61440,sA=400,Y0=5e3,rA=8,Ys=32,oA=new Set(["v","k","appId","roomId","ns","hlc","peerId","userId","pub","val","del","cert","sig"]),Z0=(n,e)=>Zg("state",[n.v,n.k,n.appId,n.roomId,n.ns,n.hlc,n.peerId,n.userId,n.pub,n.del===!0?null:e??e0(n.val),n.del===!0?1:0,n.cert?.sig??""]),$0=(n,e=Number.POSITIVE_INFINITY)=>{if(!un(n)||su(n).some(i=>!oA.has(i))||n.v!==1||n.k!=="s"&&n.k!=="u"||!gn(n.appId)||!gn(n.roomId)||!gn(n.ns)||n.ns.length>256||!Wf(n.hlc)||!Ru(n.peerId)||!_u(n.userId)||typeof n.pub!="string"||!Aa(n.pub)||!Af(n.sig)||n.cert!==void 0&&!cu(n.cert))return null;if(n.del!==void 0)return n.del===!0&&n.k==="u"&&n.val===void 0?{rec:n,bytes:Ys,canonVal:void 0}:null;if(!("val"in n)||n.val===void 0)return null;let t=Ws(n.val,e);return Array.isArray(t)?{rec:n,bytes:t[1],canonVal:t[0]}:null},aA=async(n,e,t,i)=>{let s=typeof t.hlc=="number"?[t.hlc,0]:t.hlc??[Date.now(),0],r={v:1,appId:t.appId,roomId:t.roomId,ns:t.ns,hlc:s,peerId:t.peerId,userId:t.userId,pub:$r(e),...t.cert?{cert:t.cert}:{}},o=t.del===!0?{...r,k:"u",del:!0}:{...r,k:t.kind??"s",val:t.val},a=await jg(n,Z0(o,i));return{...o,sig:a}},Nu=(n,e)=>Ea(n.hlc,e.hlc)||di(n.userId,e.userId)||di(n.peerId,e.peerId)||di(n.sig,e.sig),cA=(n,e)=>Ea(n,e)>=0?n:e,Uu=(n,e)=>({v:n.v,k:n.k,ns:n.ns,hlc:n.hlc,peerId:n.peerId,userId:n.userId,...e?{pub:n.pub}:{},...n.del===!0?{del:!0}:{val:n.val},...n.cert!==void 0?{cert:n.cert}:{},sig:n.sig}),md=(n,e,t,i)=>{if(!un(n)||"appId"in n||"roomId"in n)return null;let s=n.userId,r=n.pub===void 0&&gn(s)?i?.[s]:n.pub;return{...n,appId:e,roomId:t,pub:r}},J0=(n,e,t,i,s,r,o,a)=>{if(!gn(n)||n.length>256)throw Oe(`${o} requires a non-empty namespace string`);let c=Ws(e===void 0?null:e);if(!Array.isArray(c))throw Oe(`state "${n}" initialValue must be valid JSON`);let l=Rn(c[0]);if(t!==void 0&&(!fi(t)||t>Ou))throw Oe(`state "${n}" maxBytes must be a positive integer <= ${Ou}`);if(i!==void 0&&!s)throw ya(a);let u=null;if(s)if(i===void 0)u=r?["admin"]:null;else{let d=[i].flat();if(!d.includes("*")){let h=d.filter(Boolean);if(!h.length)throw Oe(`${a} roles must not be empty; use "*" for open`);u=h}}return[l,t??j1,u]},es=(n,e)=>{let t=n.entries.get(e);return t&&!t.rec.del?t:void 0},K0=n=>Wt(Dt(n)).byteLength+120,gd=n=>n.sig.slice(0,8),Fu=n=>Oe(`state "${n}" exceeds user quota`),j0=({appId:n,getRoomId:e,getSelfId:t,getLocalUserId:i,ensureReady:s,hasRolesPlugin:r,getRolesProvider:o,getScaleProvider:a,isPeerActive:c,isPeerPendingHandshake:l,isDirectPeer:u,getDirectPeerIds:d,isUserOnline:h,getKnownPeerUserId:p,isPeerBanned:m,getPeerRoles:b,makeInternalAction:g,onInvalidRecord:y})=>{let S=new Map,L=n0(Q1,eA,512),[E]=Sa(512,96),[C]=Sa(512,96),R=new Map,f=new Map,_=sn(128),M=new Map,A=new Set,D=new Map,B=t0(),I=!1,U=()=>I,V=v=>c(v)||!!l?.(v),O=v=>M.get(v)??0,F=v=>{if(!v)return;let $=O(v)+1;if(!M.has(v)&&M.size>=4096){for(let X of M.keys())if(!A.has(X)&&!h(X)){M.delete(X);break}}M.set(v,$)},W=(v,$)=>{U()||!v||($?A.has(v)||(A.add(v),F(v)):A.delete(v)&&F(v))},G=(v,$)=>{v.optimistic=$,v.snapshot=null},Z=v=>{v.optimistic!==null&&(v.optimistic=null,v.snapshot=null)},Se=(v,$)=>{let{promise:X,resolve:j,reject:ge}=Promise.withResolvers();return v.ops.push({...$,promise:X,resolve:j,reject:ge}),T(v),X},be=()=>!!a?.(),qe=(v,$)=>{let X=D.get(v);X&&(D.delete(v),X.resolve($))},he=v=>{if(!l?.(v))return c(v)?null:!1;let $=D.get(v);if(!$){let{promise:X,resolve:j}=Promise.withResolvers();$={promise:X,resolve:j,count:0},D.set(v,$)}return $.count>=8?!1:($.count++,$.promise)},oe=async(v,$)=>{if($&&!await $)return null;let X;try{({roomId:X}=await s())}catch{return null}return U()||!c(v)||m(v)?null:X},Ae=(v,$,X)=>{let j=0,ge=X;for(let Le of S.values()){if(Le.kind!=="u"||Le===$)continue;if(Le.optimistic&&v===i()){j++,ge+=Le.optimistic.bytes;continue}let Be=v?Le.entries.get(v):void 0;Be&&(j++,ge+=Be.bytes)}return j<32&&ge<=pd},Te=(v,$,X,j,ge)=>({prev:v,peerId:$,userId:X,roles:[...j],timestamp:ge}),Ce=(v,$,X)=>Te($,v.peerId,v.userId,X,v.hlc[0]),Ve=(v,$,X,j,ge=v.hlc[0],Le=h(v.userId))=>{let Be=i();return{...Te($,v.peerId,v.userId,X,ge),self:!!(Be&&v.userId===Be),online:Le,removed:j}},te=(v,$)=>{if(m(v.userId))return!1;if(!$)return!0;let X=o();if(!X)return!1;let j=X.getPeerRoles(v.userId);return v.cert?$.some(ge=>v.cert.roles.includes(ge)&&j.includes(ge)):$.some(ge=>j.includes(ge))},ae=(v,$,X,j,ge)=>{v.entries.delete($),v.snapshot=null,v.kind==="s"?v.emit(v.initialValue,Te(X.value,t(),X.rec.userId,ge,j)):X.rec.del||v.emit(void 0,Ve(X.rec,X.value,ge,!0,j,!1))},xe=g?g("state",{receiveWhilePending:!0,maxPayloadBytes:262144}):null,re=(v,$)=>{xe&&xe.send(v,$===void 0?void 0:{target:$}).catch(Qe)},ce=v=>{re({t:"rec",r:Uu(v,!0)})},ze=async({rec:v,bytes:$,canonVal:X},j,ge)=>{let Le=e();if(v.appId!==n||v.roomId!==Le||v.cert&&v.cert.subUserId!==v.userId)return"invalid";let Be=await Jr(v.pub);if(!Be||Be.userId!==v.userId||!await Qg(v.pub,Z0(v,X),v.sig))return"invalid";let $e=Date.now(),Ye=S.get(`${v.k}:${v.ns}`)?.entries.get(v.k==="s"?"":v.userId)?.rec.hlc[0]??0,Je=Math.min($e+Hf,Math.max($e+Ta,v.cert?v.cert.iat+Ta:0,Ye));if(v.hlc[0]>Je||v.cert&&v.hlc[0]<v.cert.iat||m(v.userId))return"drop";let We=o();if(We){let it=await We.verifyStateRecordRoles(v,j,ge);return it.valid?(B.observe(v.hlc[0]),{rec:v,roles:it.roles,bytes:$}):"drop"}return j&&j.length>0?"drop":(B.observe(v.hlc[0]),{rec:v,roles:[],bytes:$})},Y=(v,$,X,j)=>{if(j>v.maxBytes)return;let ge=Date.now(),Le=_.get($.userId);if(!Le)Le=new Map,_.set($.userId,Le);else if(!Le.has(v.namespace)&&Le.size>=32)return;let Be=Le.get(v.namespace);if(Be&&ge-Be.seenAt<Y0&&Nu($,Be.rec)<=0)return;let $e=j;for(let[Ye,Je]of Le)Ye!==v.namespace&&($e+=Je.bytes);$e>pd||Le.set(v.namespace,{slot:v,rec:$,roles:[...X],bytes:j,seenAt:ge})},ye=(v,$,X,j,ge=!1,Le=!1,Be=!1)=>{if(U())return null;let $e=v.kind==="s"?"":$.userId;if(v.kind==="u"&&!h($e))return Le&&Y(v,$,X,j),null;let Ye=v.entries.get($e);if(Ye&&Nu($,Ye.rec)<=0)return null;let Je=Ye&&!Ye.rec.del?Ye:void 0,We=Je?Je.value:v.initialValue,it=v.kind==="s"||i()!==""&&$.userId===i(),ke=!ge&&it&&v.optimistic!==null&&(v.ops.length>0||v.flushState.phase==="stepping"&&Ea($.hlc,v.flushState.signingHlc??[v.optimistic.timestamp,0])<=0)&&$.hlc[0]<=Date.now()+1e4;if($.del){if(v.kind!=="u"||!Ae($e,v,j))return null;let dt={rec:$,value:v.initialValue,prev:We,roles:[...X],bytes:j};return v.entries.set($e,dt),ke?(v.optimistic.prev=v.initialValue,dt):(!ge&&it&&Z(v),v.snapshot=null,!Be&&Je&&v.emit(void 0,Ve($,We,X,!0)),dt)}if(j>v.maxBytes||v.kind==="u"&&!Ae($e,v,j))return null;let Tt=$.val,gt={rec:$,value:Tt,prev:We,roles:[...X],bytes:j};if(v.kind==="s"){let dt=!ge&&v.optimistic!==null&&!ke?v.optimistic.value:We,Et=Ce($,We,X);if(!ge&&v.validate){let kt=!1;try{kt=v.validate(Tt,Et)}catch{kt=!1}if(!kt)return null}return v.entries.set($e,gt),ke?(v.optimistic.prev=Tt,gt):(ge||Z(v),v.snapshot=null,Be||v.emit(Tt,dt===We?Et:Ce($,dt,X)),gt)}let mt=!ge&&it&&v.optimistic!==null&&!ke?v.optimistic.value:We,bt=Ve($,We,X,!1);if(!ge&&v.validate){let dt=!1;try{dt=v.validate(Tt,bt)}catch{dt=!1}if(!dt)return null}return v.entries.set($e,gt),ke?(v.optimistic.prev=Tt,gt):(!ge&&it&&Z(v),v.snapshot=null,Be||v.emit(Tt,mt===We?bt:Ve($,mt,X,!1)),gt)},ue=v=>({startedOnline:h(v),startEpoch:O(v)}),Ee=async(v,$,X=!1,j)=>{if(U())return null;let ge=$0(v,Ou);if(!ge)return y?.($),null;if(m(ge.rec.userId))return null;let Le=S.get(`${ge.rec.k}:${ge.rec.ns}`);if(!Le||!ge.rec.del&&ge.bytes>Le.maxBytes)return null;let Be=Le.kind==="s"?"":ge.rec.userId,{startedOnline:$e,startEpoch:Ye}=Le.kind==="u"?j??ue(Be):{startedOnline:!0,startEpoch:0};if(Le.kind==="s"||$e){let We=Le.entries.get(Be);if(We&&Nu(ge.rec,We.rec)<=0||!Ae(Be,Le,ge.bytes)&&Le.kind==="u")return null}let Je=await ze(ge,Le.requiredRoles,$);if(U())return null;if(Je==="invalid")return y?.($),null;if(Je==="drop"||m(Je.rec.userId))return null;if(Le.kind==="u"){let We=O(Be);if($e){if(We!==Ye)return null}else{let it=h(Be)&&We===Ye+1;if(We!==Ye&&!it)return null}}return ye(Le,Je.rec,Je.roles,Je.bytes,!1,X&&!$e&&O(Be)===Ye)},ct=()=>{let v=[];for(let $ of S.values())for(let[X,j]of $.entries)$.kind==="u"&&!h(X)||te(j.rec,$.requiredRoles)&&v.push([$.kind==="s"?`s:${$.namespace}`:`u:${$.namespace}\0${X}`,j]);return v.sort(($,X)=>di($[0],X[0])),v},Ne=v=>{let $={},X=0;for(let[j,ge]of ct())if(!(v!==void 0&&di(j,v)<=0)){if(X>=Ua)break;$[j]=[ge.rec.hlc,gd(ge.rec)],X++}return $},lt=(v,$,X,j=!1)=>{if(!xe||U()||!c(v))return;let ge=(Je,We,it)=>re({t:"sync",p:Je,r:We,...it&&X?{n:X}:{},...j?{f:1}:{}},v);if(!$.length){j||ge({},[],!0);return}let Le=[],Be={},$e=[],Ye=0;for(let Je of $){let We=Uu(Je,!1),it=K0(We);$e.length>0&&Ye+it>nA&&(Le.push([Be,$e]),Be={},$e=[],Ye=0),Be[Je.userId]=Je.pub,$e.push(We),Ye+=it}$e.length>0&&Le.push([Be,$e]),Le.forEach(([Je,We],it)=>{ge(Je,We,it===Le.length-1)})},ut=(v,$)=>{if(!(!xe||!v.length||!be()))for(let X of d())X!==$&&!m(X)&&lt(X,v,void 0,!0)},q=v=>u(v)&&!m(v),Mt=xg({maxPages:tA,canSync:()=>!!xe&&S.size>0,getDirectPeers:d,isPeerSendable:q,sendPull:async(v,$)=>{if(!xe||U()||!q(v))return;let X={t:"pull",d:Ne($),...$!==void 0?{c:$}:{}};await xe.send(X,{target:v})}});if(xe){let v=($,X)=>{let j=he($);j!==!1&&oe($,j).then(ge=>ge!==null?X(ge):void 0).catch(Qe)};xe.onMessage(($,{peerId:X})=>{if(U()||m(X)||!un($))return;let j=$;if(j.t==="rec"){if(!L.consume(X))return;let ge=un(j.r)&&gn(j.r.userId)?j.r.userId:void 0,Le=ge?ue(ge):void 0;v(X,async Be=>{let $e=md(j.r,n,Be);if(!$e){y?.(X);return}if(u(X)&&$e.peerId===X){let Ye=p(X);if(Ye&&Ye!==$e.userId){y?.(X);return}}await Ee($e,X,!0,Le)});return}if(j.t==="pull"){if(E(X)||!un(j.d))return;if(!Tf(j.c)){y?.(X);return}let ge=Wr(j.d);if(ge.length>Ua){y?.(X);return}let Le=new Map;for(let[$e,Ye]of ge){if(!Array.isArray(Ye)||Ye.length!==2||!Wf(Ye[0])||typeof Ye[1]!="string"||Ye[1].length>16){y?.(X);return}Le.set($e,[Ye[0],Ye[1]])}let Be=j.c;v(X,()=>{let $e=ct().filter(([ke])=>Be===void 0||di(ke,Be)>0),Ye=$e.slice(0,Ua),Je=$e.length>Ua?Ye[Ye.length-1][0]:void 0,We=(ke,Tt,gt,mt)=>{let bt=Ea(ke,gt);return bt>0||bt===0&&Tt!==mt},it=[];for(let[ke,Tt]of Ye){let gt=Tt.rec,mt=Le.get(ke);(!mt||We(gt.hlc,gd(gt),mt[0],mt[1]))&&it.push(gt)}if(lt(X,it,Je),Be===void 0&&!Mt.isPullInFlight(X))for(let[ke,Tt]of Le){let gt,mt="";if(ke.startsWith("s:")){let Et=S.get(ke);Et?.kind==="s"&&(gt=Et)}else if(ke.startsWith("u:")){let Et=ke.indexOf("\0");if(Et>2){let kt=ke.slice(Et+1),rn=S.get(ke.slice(0,Et));rn?.kind==="u"&&h(kt)&&(gt=rn,mt=kt)}}if(!gt)continue;let bt=gt.entries.get(mt),dt=bt&&te(bt.rec,gt.requiredRoles)?bt.rec:void 0;if(!dt||We(Tt[0],Tt[1],dt.hlc,gd(dt))){Mt.pullPeer(X,!0);break}}});return}if(j.t==="sync"){if(j.f&&!be()||(j.f?C:E)(X)||!un(j.p)||!Array.isArray(j.r))return;if(j.r.length>Ua||!Tf(j.n)){y?.(X);return}j.f||Mt.onSyncPage(X,j.n);let ge=j.p,Le=new Map;for(let Be of j.r)if(un(Be)&&Be.k==="u"&&gn(Be.userId)){let $e=Be.userId;Le.has($e)||Le.set($e,ue($e))}v(X,async Be=>{let $e=[];for(let Ye of j.r){if(U()||m(X))return;let Je=md(Ye,n,Be,ge);if(!Je){y?.(X);return}let We=await Ee(Je,X,!0,Je.k==="u"?Le.get(Je.userId):void 0);We&&$e.push(We.rec)}ut($e,X)})}})}let rt=async(v,$,X)=>{let j=o();if(j){let ge=await j.getStateWriteCert(v,$);return[ge.cert,ge.roles]}if(v&&v.length>0)throw Oe(`${Zi} to update state "${$}": requires [${v.join(", ")}]`);return[null,[...b(X)]]},ot=v=>{for(let $ of v)$.resolve()},ee=(v,$)=>{for(let X of v)X.reject($)},N=(v,$)=>{if(!v.optimistic||v.ops.length>0)return;let X=v.optimistic;Z(v);let j=Date.now(),ge=t(),Le=$?[...b($)]:[];if(v.kind==="s"){let Be=v.entries.get("")?.value??v.initialValue;Be!==X.value&&v.emit(Be,Te(X.value,ge,$,Le,j))}else{let Be=$?es(v,$):void 0;Be?(X.del||Be.value!==X.value)&&v.emit(Be.value,{...Te(X.del?v.initialValue:X.value,ge,$,Le,j),self:!0,online:!0,removed:!1}):X.del||v.emit(void 0,{...Te(X.value,ge,$,Le,j),self:!0,online:!0,removed:!0})}},J=(v,$,X,j)=>{if(U()){ot($);return}N(v,j),ee($,X)},pe=(v,$,X)=>X===1&&Array.isArray(Ws($))?Oe(`state "${v.namespace}" exceeds maxBytes (${v.maxBytes})`):Oe(`state "${v.namespace}" value must contain only finite JSON numbers`),T=v=>{switch(v.flushState.phase){case"pacing":case"stepping":return v.flushState.flushPromise;case"idle":break;default:return St(v.flushState)}let{promise:$,resolve:X}=Promise.withResolvers();return(async()=>{try{for(;!U()&&v.ops.length>0;){if(!(v.ops.some(Be=>!!Be.urgent)||!Number.isFinite(v.lastBroadcastAt)||U())){let Be=Math.min(q0,q0-(performance.now()-v.lastBroadcastAt));Be>0&&await new Promise($e=>{let Ye=!1,Je=()=>{Ye||(Ye=!0,clearTimeout(We),$e())},We=setTimeout(Je,Be);Ot(We),v.flushState={phase:"pacing",flushPromise:$,wake:Je}})}if(U()||v.ops.length===0)break;let{promise:j,resolve:ge}=Promise.withResolvers(),Le={phase:"stepping",flushPromise:$,stepPromise:j,signingHlc:null,activeOps:[]};v.flushState=Le;try{let Be,$e,Ye,Je,We;try{if({selfId:Be,user:$e,roomId:Ye}=await s(),U()){ot(v.ops.splice(0));break}[Je,We]=await rt(v.requiredRoles,v.namespace,$e.userId)}catch(gt){J(v,v.ops.splice(0),gt,i());continue}if(U()){ot(v.ops.splice(0));break}Je&&B.observe(Je.iat);let it=v.ops.splice(0);if(!it.length)continue;Le.activeOps.push(...it);let ke=$e.userId,Tt=v.kind==="s"?"":ke;for(let gt=0;gt<rA&&it.length>0;gt++){if(U()){ot(it),it=[];break}let mt=v.entries.get(Tt),bt=mt&&!mt.rec.del?mt:void 0,dt=bt?bt.value:v.initialValue,Et=null,kt=0,rn,Yt=[],ii=cA(mt?.rec.hlc??Gf,[Je?.iat??0,0]),Qs=Math.max(Date.now(),B.peek(),ii[0]);for(let ne of it){let de=mt?.rec.sig===ne.baseSig;if(ne.optimisticGen!==void 0&&(de||!ne.updater)){ne.del?(dt=v.initialValue,Et="del",kt=ne.prevalidatedBytes??Ys,rn=void 0):(dt=ne.next,Et="set",kt=ne.prevalidatedBytes??0,rn=ne.prevalidatedJson),Yt.push(ne);continue}if(ne.del){if(!Ae(ke,v,Ys)){ne.reject(Fu(v.namespace));continue}dt=v.initialValue,Et="del",kt=Ys,rn=void 0,Yt.push(ne);continue}let He=ne.updater??ne.next,je;try{je=typeof He=="function"?He(dt):He}catch(yt){ne.reject(yt);continue}let Xe=Ws(je,v.maxBytes);if(typeof Xe=="number"){ne.reject(pe(v,je,Xe));continue}let[Ke,ft]=Xe;if(je=Rn(Ke),v.kind==="u"&&!Ae(ke,v,ft)){ne.reject(Fu(v.namespace));continue}if(v.validate){let yt=Te(dt,Be,ke,We,Qs),Rt=!1;try{Rt=v.kind==="s"?v.validate(je,yt):v.validate(je,{...yt,self:!0,online:!0,removed:!1})}catch(ht){ne.reject(ht);continue}if(!Rt){ne.reject(Oe(`state validation failed for "${v.namespace}"`));continue}}dt=je,Et="set",kt=ft,rn=Ke,Yt.push(ne)}if(!Yt.length||!Et){it=[];break}let Cs=Math.min(Hf,Math.max(Ta,Je?Je.iat-Date.now()+1e3:0,mt?mt.rec.hlc[0]-Date.now()+1e3:0)),gi;try{let ne=B.nextHlc(v.namespace,ii,Cs);Le.signingHlc=ne,gi=await aA($e.sign,$e.signPubJwk,{kind:v.kind,appId:n,roomId:Ye,ns:v.namespace,hlc:ne,peerId:Be,userId:ke,...Et==="del"?{del:!0}:{val:dt},cert:Je},rn)}catch(ne){J(v,Yt,ne,ke),it=[];break}finally{Le.signingHlc=null}if(U()){Z(v),ot(Yt),it=[];break}if(!te(gi,v.requiredRoles)){N(v,ke),ee(Yt,Oe(`${Zi} to update state "${v.namespace}"`)),it=[];break}let yi=v.entries.get(Tt);if(yi&&Nu(gi,yi.rec)<=0){if(B.observe(yi.rec.hlc[0]),Yt.some(ne=>!!ne.updater)){it=Yt;continue}N(v,ke),ot(Yt),it=[];break}let P=Yt[Yt.length-1]?.optimisticGen,K=P!==void 0&&v.optimistic?.gen===P,_e=P!==void 0&&v.optimistic!==null&&v.optimistic.gen>P;K&&Z(v),ye(v,gi,We,kt,!0,!1,K||_e)&&(v.lastBroadcastAt=performance.now(),ce(gi)),ot(Yt),it=[];break}it.length>0&&J(v,it,Oe(`concurrent state contention exceeded for "${v.namespace}"`),ke)}finally{Le.activeOps.length=0,ge()}}}finally{v.flushState={phase:"idle"},X()}})(),$},x=v=>{if(v.optimistic)return v.optimistic.del?v.initialValue:v.optimistic.value;if(v.kind==="s")return v.entries.get("")?.value??v.initialValue;let $=i();return $?es(v,$)?.value??v.initialValue:v.initialValue},H=v=>{if(U())return"noop";let $=i();if(!$)return"defer";if(m($))return Oe(`${Zi} to update state "${v.namespace}"`);if(v.requiredRoles===null||v.requiredRoles.length===0)return"sync";let X=o();if(!X)return r()?"defer":Oe(`${Zi} to update state "${v.namespace}": requires [${v.requiredRoles.join(", ")}]`);if(!X.isAuthorityResolved())return"defer";let j=X.getPeerRoles($);return v.requiredRoles.some(ge=>j.includes(ge))?"sync":Oe(`${Zi} to update state "${v.namespace}": requires [${v.requiredRoles.join(", ")}]`)},ie=(v,$,X)=>{let j=H(v);if(j==="noop")return Promise.resolve();if(j instanceof Error)return Promise.reject(j);if(j==="defer")return Se(v,{del:$,next:X});let ge=i(),Le=t(),Be=ge?[...b(ge)]:[],$e=x(v),Ye=Math.max(Date.now(),B.peek());if($){if(!Ae(ge,v,Ys))return Promise.reject(Fu(v.namespace));let dt=v.optimistic?!v.optimistic.del:!!(ge&&es(v,ge)),Et=++v.optGen;return G(v,{gen:Et,del:!0,value:v.initialValue,prev:$e,bytes:Ys,timestamp:Ye}),dt&&v.kind==="u"&&v.emit(void 0,{...Te($e,Le,ge,Be,Ye),self:!0,online:!0,removed:!0}),Se(v,{del:!0,next:void 0,optimisticGen:Et,prevalidatedBytes:Ys})}let Je;try{Je=typeof X=="function"?X($e):X}catch(dt){return Promise.reject(dt)}let We=Ws(Je,v.maxBytes);if(typeof We=="number")return Promise.reject(pe(v,Je,We));let[it,ke]=We;if(Je=Rn(it),v.kind==="u"&&!Ae(ge,v,ke))return Promise.reject(Fu(v.namespace));let Tt=Te($e,Le,ge,Be,Ye);if(v.validate){let dt=!1;try{dt=v.kind==="s"?v.validate(Je,Tt):v.validate(Je,{...Tt,self:!0,online:!0,removed:!1})}catch(Et){return Promise.reject(Et)}if(!dt)return Promise.reject(Oe(`state validation failed for "${v.namespace}"`))}let gt=++v.optGen;G(v,{gen:gt,del:!1,value:Je,prev:$e,bytes:ke,timestamp:Ye}),v.kind==="s"?v.emit(Je,Tt):v.emit(Je,{...Tt,self:!0,online:!0,removed:!1});let mt=v.kind==="s"?"":ge,bt=v.entries.get(mt)?.rec.sig;return Se(v,{del:!1,next:Je,...typeof X=="function"?{updater:X}:{},...bt!==void 0?{baseSig:bt}:{},optimisticGen:gt,prevalidatedJson:it,prevalidatedBytes:ke})},se=(v,$,X,j,ge)=>({namespace:v,initialValue:$,requiredRoles:X,maxBytes:j,entries:new Map,optimistic:null,optGen:0,snapshot:null,clearListeners:ge,api:null,ops:[],flushState:{phase:"idle"},lastBroadcastAt:-1/0}),we=(v,$,X)=>($.api=X,U()||(S.set(v,$),Mt.scheduleRepull()),X),De=((v,$,X)=>{let j=`s:${v}`,ge=S.get(j);if(ge)return ge.api;let[Le,Be,$e]=J0(v,$,X?.maxBytes,X?.roles,r()||!!o(),!0,"makeState","state role gating"),[Ye,Je,We]=jn("state handler"),it=X?.validate,ke={...se(v,Le,$e,Be,We),kind:"s",...it?{validate:it}:{},emit:Je},Tt=()=>{if(ke.optimistic){let mt=i();return Te(ke.optimistic.prev,t(),mt,mt?[...b(mt)]:[],ke.optimistic.timestamp)}let gt=ke.entries.get("");return gt?Ce(gt.rec,gt.prev,gt.roles):null};return we(j,ke,Ki({get:()=>x(ke),set:gt=>ie(ke,!1,gt),getMeta:Tt,onChange:(gt,mt)=>Ye(gt,mt,()=>{let bt=Tt();return bt?[[x(ke),bt]]:[]})},["onChange"]))}),me=((v,$,X)=>{let j=`u:${v}`,ge=S.get(j);if(ge)return ge.api;let[Le,Be,$e]=J0(v,$,X?.maxBytes,X?.roles,r()||!!o(),!1,"makeUserState","user state role gating"),[Ye,Je,We]=jn("user state handler"),it=X?.validate,ke={...se(v,Le,$e,Be,We),kind:"u",...it?{validate:it}:{},emit:Je},Tt=mt=>{let bt=i();if(mt.length===0)return[!0,bt||void 0];let dt=mt[0];if(!dt)return[!1,void 0];let Et=t();if(Et!==""&&dt===Et||bt!==""&&dt===bt)return[!0,bt||void 0];let kt=es(ke,dt)?dt:p(dt)??dt;return[bt!==""&&kt===bt,kt]},gt=()=>{if(!ke.optimistic||ke.optimistic.del)return null;let mt=i();return{...Te(ke.optimistic.prev,t(),mt,mt?[...b(mt)]:[],ke.optimistic.timestamp),self:!0,online:!0,removed:!1}};return we(j,ke,Ki({get:(...mt)=>{let[bt,dt]=Tt(mt);return bt&&ke.optimistic?ke.optimistic.del?ke.initialValue:ke.optimistic.value:dt!==void 0?es(ke,dt)?.value??ke.initialValue:ke.initialValue},getAll:()=>{if(!ke.snapshot){let mt={};for(let[dt,Et]of ke.entries)Et.rec.del||(mt[dt]=Et.value);let bt=i();ke.optimistic&&bt&&(ke.optimistic.del?delete mt[bt]:mt[bt]=ke.optimistic.value),ke.snapshot=Object.freeze(mt)}return ke.snapshot},has:(...mt)=>{let[bt,dt]=Tt(mt);return bt&&ke.optimistic?!ke.optimistic.del:!!(dt!==void 0&&es(ke,dt))},set:mt=>ie(ke,!1,mt),clear:()=>ie(ke,!0),getMeta:(...mt)=>{let[bt,dt]=Tt(mt);if(bt&&ke.optimistic)return gt();let Et=dt?es(ke,dt):void 0;return Et?Ve(Et.rec,Et.prev,Et.roles,!1):null},onChange:(mt,bt)=>Ye(mt,bt,()=>{let dt=[],Et=i(),kt=!1;for(let[rn,Yt]of ke.entries){if(ke.optimistic&&Et&&rn===Et){kt=!0;let ii=gt();ii&&dt.push([ke.optimistic.value,ii]);continue}Yt.rec.del||dt.push([Yt.value,Ve(Yt.rec,Yt.prev,Yt.roles,!1)])}if(ke.optimistic&&!kt){let rn=gt();rn&&dt.push([ke.optimistic.value,rn])}return dt})},["onChange"]))}),ve=v=>{if(U()||!V(v)||m(v))return;let $=i(),X=!1;for(let j of S.values())if(j.kind==="u"&&(j.flushState.phase!=="idle"||j.ops.length>0||$&&es(j,$))){X=!0;break}if(X)return(async()=>{try{let j=[];for(let Je of S.values()){if(Je.kind!=="u")continue;let We=Je.ops.length>0;if(We)for(let it of Je.ops)it.urgent=!0,j.push(it.promise.then(Qe,Qe));switch(Je.flushState.phase){case"pacing":We&&Je.flushState.wake();break;case"idle":We&&T(Je);break;case"stepping":We||j.push(Je.flushState.stepPromise);break;default:St(Je.flushState)}}if(j.length>0){let Je;await Promise.race([Promise.allSettled(j),new Promise(We=>{Je=setTimeout(We,sA),Ot(Je)})]),Je!==void 0&&clearTimeout(Je)}let ge=i();if(!ge||U()||!V(v)||m(v))return;let Le={},Be=[],$e=new Set,Ye=0;for(let Je of S.values()){if(Je.kind!=="u")continue;let We=es(Je,ge);if(!We)continue;let it=Uu(We.rec,!1),ke=K0(it);Ye+ke>iA||(Le[We.rec.userId]=We.rec.pub,Be.push(it),$e.add(We.rec.sig),Ye+=ke)}return $e.size>0&&f.set(v,$e),Be.length>0?{ok:!0,p:Le,r:Be}:void 0}catch{return}})()},Pe=v=>U()||!V(v)||m(v),Ge=async(v,$,X)=>{try{let j=!un($.p)||!Array.isArray($.r)||$.r.length>32;if(Pe(v)||j){!U()&&j&&y?.(v);return}let ge;try{({roomId:ge}=await s())}catch{return}if(Pe(v))return;let Le=$.p,Be=p(v),$e=[],Ye=0,Je=Date.now();for(let We of $.r){if(Pe(v))return;let it=md(We,n,ge,Le),ke=it&&it.k==="u"?$0(it,Ou):null;if(!ke||Be&&ke.rec.userId!==Be){y?.(v);return}let Tt=S.get(`u:${ke.rec.ns}`);if(!Tt||Tt.kind!=="u"||ke.bytes>Tt.maxBytes)continue;let gt=await ze(ke,Tt.requiredRoles,v);if(Pe(v))return;if(gt==="invalid"){y?.(v);return}if(gt!=="drop"){if(Ye+=gt.bytes,Ye>pd)return;$e.push({slot:Tt,rec:gt.rec,roles:gt.roles,bytes:gt.bytes,seenAt:Je})}}!Pe(v)&&$e.length>0&&R.set(v,$e)}finally{X?.()}},z=(v,$)=>{let X=i();if(!X||!xe||U())return;let j=[];for(let ge of S.values()){let Le=ge.entries.get(ge.kind==="s"?"":X);Le&&Le.rec.userId===X&&!$?.has(Le.rec.sig)&&te(Le.rec,ge.requiredRoles)&&j.push(Le.rec)}if(j.length!==0)if(be())lt(v,j,void 0,!0);else for(let ge of j)re({t:"rec",r:Uu(ge,!0)},v)},le=(v,$,X)=>{if(U())return;let j=f.get(v);f.delete(v);let ge=R.get(v);if(ge){R.delete(v);let Be=[];for(let $e of ge)if($e.rec.userId===$){let Ye=ye($e.slot,$e.rec,$e.roles,$e.bytes);Ye&&Be.push(Ye.rec)}else y?.(v);ut(Be,v)}let Le=_.get($);if(Le){_.delete($);let Be=Date.now(),$e=[];for(let Ye of Le.values())if(Be-Ye.seenAt<Y0&&S.get(`u:${Ye.slot.namespace}`)===Ye.slot&&te(Ye.rec,Ye.slot.requiredRoles)){let Je=ye(Ye.slot,Ye.rec,Ye.roles,Ye.bytes);Je&&$e.push(Je.rec)}ut($e,v)}qe(v,!0),X&&xe&&S.size>0&&(z(v,j),Mt.onPeerJoined(v,be()))},Me=v=>{R.delete(v),f.delete(v),L.delete(v),qe(v,!1),Mt.onPeerDisconnected(v)};return{makeState:De,makeUserState:me,verifyAndApplyStateRecord:async(v,$)=>!!await Ee(v,$),prepareHandshakeReady:ve,stageHandshakeUserState:Ge,setUserPresence:W,onPeerJoined:le,onPeerDisconnected:v=>{Me(v)},onUserLeft:v=>{if(U()||h(v))return;_.delete(v);let $=Date.now();for(let X of S.values())if(X.kind==="u"){let j=X.entries.get(v);j&&ae(X,v,j,$,[...j.roles])}},purgeBannedUser:v=>{if(U())return;W(v,!1),_.delete(v);let $=i(),X=Date.now(),j=!1;for(let ge of S.values()){$&&v===$&&Z(ge);let Le=ge.kind==="s"?"":v,Be=ge.entries.get(Le);Be&&(ge.kind==="u"||Be.rec.userId===v)&&(ae(ge,Le,Be,X,[]),ge.kind==="s"&&(j=!0))}j&&Mt.scheduleRepull()},clearPeer:Me,destroy:()=>{I||(I=!0,Mt.destroy(),R.clear(),f.clear(),_.clear(),A.clear(),M.clear(),L.clear(),D.forEach(v=>v.resolve(!1)),D.clear(),S.forEach(v=>{Z(v);let $=v.ops.splice(0),X=[];switch(v.flushState.phase){case"pacing":v.flushState.wake(),v.flushState={phase:"idle"};break;case"stepping":X=v.flushState.activeOps.splice(0);break;case"idle":break;default:St(v.flushState)}ot(X),ot($),v.clearListeners()}))}}};var lA=50,Q0="beforeunload",Fa=new Set,uA=Object.freeze([]),ey=()=>Fa.forEach(n=>n()),hA=n=>(Fa.add(n),Fa.size===1&&addEventListener(Q0,ey),()=>{Fa.delete(n),Fa.size||removeEventListener(Q0,ey)}),fA=n=>!!(n&&typeof n=="object"&&typeof n.then=="function"),dA=(n,e,t)=>{if(n!==void 0&&!Array.isArray(n))throw Oe("use must be an array of room plugins");let i=null,s=null;for(let r of n??[]){let o=r&&typeof r=="object"?r[sg]:void 0;if(!o)throw Oe("invalid plugin in use[]; expected roles() or scale()");if(o.kind==="roles"){if(i)throw Oe('duplicate plugin "roles" in use[]');i=o}else{if(s)throw Oe('duplicate plugin "scale" in use[]');s=o}}if(!i&&au.test(e))throw fg;return i?.selfAsAdmin&&Jg(t)&&lg(),[i,s]},ty=n=>n.phase==="leaving"||n.phase==="left",Bu=n=>n.phase==="direct-pending"||n.phase==="virtual-upgrading",yd=n=>n.phase==="virtual-only"||n.phase==="virtual-upgrading",ny=(n,e,t,i={})=>{let{endpointIdentity:s,clientId:r,appId:o="",roomId:a="",password:c="",maxUsers:l,identity:u,maxReceiveBytes:d,onBeforeLeave:h}=i;if(l!==void 0&&!fi(l))throw Gs("maxUsers");u!==void 0&&xu({identity:u});let[p,m]=dA(i.use,a,u),b=!!p,g=s&&!fA(s)?s:void 0,y=r??(g?g.peerId:vu()),S=g?g.peerId:"",L="",E={phase:"active"},C=!1,R=a,f=null,_=null,M=null,A=()=>S,D=()=>L,B=()=>ty(E),I=()=>E.phase==="active",U=()=>{M=null},V=new Set,O=[],F=w=>{let[k,Q,Ue]=jn(w);return O.push(Ue),[k,Q]},[W,G]=F("onPeerActivated"),[Z,Se]=F("onPeerDeactivated"),[be,qe]=F("onRoomIdChanged"),[he,oe]=F("onLeave"),[Ae,Te]=F("onPeerJoin"),[Ce,Ve]=F("onPeerLeave"),[te,ae]=F("onUserJoin"),[xe,re]=F("onUserLeave"),[ce,ze]=F("onError"),Y=w=>{B()||ze({...w,appId:o,roomId:R})},ye=w=>{C||E.phase!=="active"||(C=!0,E={phase:"setup-failed"},queueMicrotask(()=>{Y(w),rn()}))},ue=(s?Promise.resolve(s):qg(o,y)).then(w=>(S=w.peerId,w),w=>{throw ye({code:"identity-failed",message:yn(w,"endpoint identity resolution failed"),cause:w}),w});ue.catch(Qe);let Ee=S?Promise.resolve(S):ue.then(w=>w.peerId);Ee.catch(Qe);let ct=w=>{w&&w!==R&&(R=w,qe(w))},Ne=new Map,lt=Kg(o,a,u===void 0?void 0:{identity:u},y).then(w=>(L=w.userId,B()||Re?.setUserPresence(L,!0),U(),w),w=>{throw ye({code:"identity-failed",message:yn(w,"identity resolution failed"),cause:w}),w});lt.catch(Qe);let ut=p?.selfAsAdmin&&!au.test(a)?lt.then(w=>{let k=_g(a,w.userId);return B()||ct(k),k}):void 0;ut?.catch(Qe);let q=w=>!!(w&&w.session.phase!=="direct-pending"),Mt=(w,k)=>k?!!w:q(w),rt=w=>w.session.phase==="direct-active"||Bu(w.session)&&w.session.verified,ot=w=>{let k=A();return k&&w===k?D():Ne.get(w)?.userId??_?.getPeerUserId(w)??w},ee=w=>{let k=A();return k&&w===k?D()||void 0:Ne.get(w)?.userId??_?.getPeerUserId(w)},N=(w,k)=>{let Q=0;for(let[Ue,Ze]of Ne)Ue!==k&&q(Ze)&&ot(Ue)===w&&Q++;return Q},J=(w,k,Q)=>{let Ue=k.emittedUserId;if(!Ue||Ue===Q){k.emittedUserId=Q,!Ue&&!B()&&Re?.setUserPresence(Q,!0);return}let Ze=D(),st=N(Ue,w)===0,nt=N(Q,w)===0;k.emittedUserId=Q,B()||(st&&(!Ze||Ue!==Ze)&&(re({userId:Ue,peerId:w}),Re?.setUserPresence(Ue,!1),Re?.onUserLeft(Ue)),nt&&(!Ze||Q!==Ze)&&(Re?.setUserPresence(Q,!0),Re?.onPeerJoined(w,Q,T(w)),ae({userId:Q,peerId:w,roles:Me(w)})))},pe=(w,k)=>{if(!k)return;let Q=Ne.get(w);!Q||rt(Q)||Q.userId!==k&&(Q.userId=k,U(),q(Q)&&J(w,Q,k))},T=w=>Ne.get(w)?.session.phase==="direct-active",x=w=>q(Ne.get(w)),H=w=>Ne.has(w),ie=(w,k=!1)=>{let Q=Ne.get(w)?.session;if(!(!Q||Q.phase==="virtual-only"))return Q.phase==="direct-active"||k?Q.peer:void 0},se=(w=!1)=>{let k=[];for(let[Q,Ue]of Ne)Mt(Ue,w)&&k.push(Q);return k},we=(w=!0)=>{let k=[];for(let Q of Ne.keys()){let Ue=ie(Q,!w);Ue&&k.push([Q,Ue])}return k},De=(w=!0)=>we(w).map(k=>k[0]),me=(w,k)=>{switch(delete k.deferredReady,k.session.phase){case"virtual-upgrading":k.session={phase:"virtual-only",virtual:k.session.virtual},U();return;case"direct-pending":case"direct-active":Ne.delete(w),U();return;case"virtual-only":return;default:St(k.session)}},ve=(w,k)=>{let Q=[];for(let[Ue,Ze]of Ne)Mt(Ze,k)&&ot(Ue)===w&&Q.push(Ue);return Q},Pe=w=>{let k=ve(w,!1);return k.length?k:ve(w,!0)},Ge=(w,k=!1)=>{if(!w)return;let Q=[],Ue=new Set,Ze=st=>{Ue.has(st)||(Ue.add(st),Q.push(st))};for(let st of Array.isArray(w)?w:[w])if(Mt(Ne.get(st),k))Ze(st);else{let nt=ve(st,k);nt.length?nt.forEach(Ze):Ze(st)}return Q},z=(w,k=!1)=>Mt(Ne.get(w),k)?w:ve(w,k).sort((Q,Ue)=>{let Ze=T(Q);return Ze!==T(Ue)?Ze?-1:1:di(Q,Ue)})[0],le=w=>!!(w&&f?.isPeerBanned(w)),Me=(w=A())=>f?.getPeerRoles(w)??uA,Re=null,Ie=(w,k,Q)=>{if(B())return;let Ue=D();Q&&(!Ue||k!==Ue)&&Re?.setUserPresence(k,!0),Re?.onPeerJoined(w,k,T(w));let Ze=Me(w);Te({peerId:w,userId:k,roles:Ze}),Q&&(!Ue||k!==Ue)&&ae({userId:k,peerId:w,roles:Ze})},Fe=(w,k,Q,Ue)=>{if(!k)return;let Ze=D();Re?.onPeerDisconnected(w),Se(w),B()||(Ve({peerId:w,userId:Ue}),Q&&(!Ze||Ue!==Ze)&&(re({userId:Ue,peerId:w}),Re?.setUserPresence(Ue,!1),Re?.onUserLeft(Ue)))},et=Qe,v=(w,k)=>{let Q=Ge(w);return(Q?Array.isArray(Q)?Q:[Q]:se(!1)).flatMap(Ue=>x(Ue)?[Promise.resolve(k(Ue,ie(Ue,!1)))]:(cg(Ue),[]))},$=w=>{let k=!1,Q=()=>{Ue()},Ue=v0(w,40,150,()=>{k=!0,V.delete(Q)});k||V.add(Q)},X=(w,k,Q)=>{let Ue=ie(w,!0);Ue&&(!k||Ue===k||Q===Gn)&&Cs.send("",{target:w}).catch(Qe),kt(w,k,Q)},j=(w,k)=>{k!==Gn&&Y({code:"peer-error",peerId:w,message:yn(k,"peer error"),cause:k})},ge=(w,k)=>{H(w)&&j(w,k),X(w,void 0,k)},Le=X0({iterate:v,isActive:x,onPeerError:ge,preparePeer:w=>{let k=ie(w,!1);return k?Promise.resolve(k):_?_.prepareMediaPeer(w):Promise.reject(Vr)},getPeerUserId:ot,onPeerMediaPinChange:(w,k)=>{_?.setPeerMediaPinned(w,k)}}),Be=(w,k)=>{let Q=Ne.get(w)?.session;if(Q)switch(Q.phase){case"direct-active":return Q.transport;case"direct-pending":return k?Q.transport:void 0;case"virtual-upgrading":return k?Q.transport:Q.virtual;case"virtual-only":return Q.virtual;default:return St(Q)}},{makeAction:$e,makeInternalAction:Ye,makeInternalRequestAction:Je,handleData:We,clearPeer:it,clearListeners:ke}=U0({getPeerIds:se,canReceiveFromPeer:(w,k)=>!le(w)&&(x(w)||_t.canReceiveFromPeer(w,k)),onPeerError:ge,getTransport:Be,broadcastInline:(w,k,Q)=>_?_.broadcastInline(w,k,Q):!1,registerActionAuthority:(w,k)=>{if(!f)throw ya("action role gating");_?.registerActionAuthority(w,k)},getLocalActionCert:(w,k)=>f?f.getLocalActionCert(w,k):Promise.resolve(null),authorizePeerAction:(w,k,Q)=>f?f.authorizePeerAction(w,k,Q):!1,getPeerRoles:w=>Me(w),getPeerUserId:ot,resolveSendTarget:Ge,resolveRequestTarget:z,onUnknownType:w=>{w==="@_state"&&!B()&&bt()},...d===void 0?{}:{maxReceiveBytes:d}}),Tt=async()=>(await tn,[await lt,await f?.getAuthorityInfo()]),[gt,mt]=Sa(512,8),bt=()=>{if(!Re){let w=j0({appId:o,getRoomId:()=>R,getSelfId:A,getLocalUserId:D,ensureReady:async()=>{let[k,Q]=await Tt();return{selfId:A(),user:k,roomId:Q?.roomId??R}},hasRolesPlugin:()=>b,getRolesProvider:()=>f,getScaleProvider:()=>_,isPeerActive:x,isPeerPendingHandshake:k=>!!(_t.getPeer(k)&&!T(k)),isDirectPeer:T,getDirectPeerIds:()=>De(!0),isUserOnline:k=>{let Q=D();return!!(Q&&k===Q||N(k)>0)},getKnownPeerUserId:ee,isPeerBanned:k=>!!(k&&le(k)),getPeerRoles:k=>Me(k),makeInternalAction:Ye,onInvalidRecord:k=>{let Q=A();!k||k===Q||gt(k)&&(mt(k),ge(k,ou("excessive invalid state records")))}});if(B())w.destroy();else{L&&w.setUserPresence(L,!0);for(let[k,Q]of Ne)q(Q)&&w.setUserPresence(ot(k),!0)}Re=w}return Re},dt=w=>{let k=Ne.get(w);if(!k)return[!1,!1,ot(w),void 0];let Q=q(k),Ue=k.emittedUserId??k.userId??_?.getPeerUserId(w)??w,Ze=k.session.phase==="virtual-only"?void 0:k.session.peer,st=yd(k.session)?k.session.virtual:null;Ne.delete(w),st?.close?.();let nt=Q&&N(Ue,w)===0;return Q&&U(),[Q,nt,Ue,Ze]},Et=(w,k)=>{Re?.clearPeer(w),it(w,k),Le.clearPeer(w)},kt=(w,k,Q)=>{let Ue=Q===void 0?Vr:In(Q,Ni),Ze=Ue===Gn,st=ie(w,!0);if(k){if(st!==k)if(Ze){if(_?.markPeerBanned(w),!H(w))return}else return}else if(!H(w)){Ze&&_?.markPeerBanned(w);return}let nt=Ne.get(w);if(!Ze&&st&&nt?.session.phase==="virtual-upgrading"){Ke(w,Ue),Re?.clearPeer(w),me(w,nt),st.destroy(),_?.removeDirectPeer(w,st,Ue),e(w,!1);return}Ze&&_?.markPeerBanned(w);let Lt=l!==void 0&&_e&&ne(!0).size>=l;Ke(w,Ue),Et(w,Ue);let[en,zt,jt,vn]=dt(w);if(Fe(w,en,zt,jt),vn){(Ze||Q===Hr)&&!B()?$(vn):vn.destroy(),_?.removeDirectPeer(w,vn,Ue);let fo=Lt&&l!==void 0&&ne(!0).size<l,Jd=!Ze&&Q!==Hr&&(Q!==Mf||fo);Jd&&fo&&(_e=!1),e(w,Jd)}else en&&_?.removeDirectPeer(w,void 0,Ue)},rn=()=>{if(ty(E))return E.promise;let{promise:w,resolve:k,reject:Q}=Promise.withResolvers();return E={phase:"leaving",promise:w},(async()=>{h?.(),P.clear();for(let nt of se(!0))_t.clearPeer(nt,bf);oe();let Ue=_?De(!1).filter(nt=>{let Lt=Ne.get(nt)?.session;return Lt&&Lt.phase!=="virtual-only"&&Lt.transport.isOpen}):void 0,Ze=Ne.size>0&&(!Ue||Ue.length>0),st=new AbortController;Ze&&Cs.send("",{...Ue?{target:Ue}:{},signal:st.signal}).catch(Qe),_&&await _.announceLeave(),Ze&&await new Promise(nt=>{setTimeout(nt,lA)}),st.abort();try{_?.destroy();for(let Lt of V)Lt();V.clear();let nt=se(!0);for(let Lt of nt){let en=Ne.get(Lt);if(!en)continue;let zt=en.session.phase==="virtual-only"?null:en.session.peer,jt=yd(en.session)?en.session.virtual:null;Ne.delete(Lt),zt?.destroy(),jt?.close?.()}Ne.clear(),U();for(let Lt of nt)Et(Lt,bf)}finally{E={phase:"left",promise:w};for(let nt of[...O,Le.clearListeners,ke,()=>Re?.destroy()])nt();try{et()}finally{t()}}})().then(k,Q),w},Yt=Je("ping");Yt.onRequest(()=>"");let ii=Ye("signal"),Qs=Ye("stream",{maxPayloadBytes:65536}),Cs=Ye("leave",{sendToPending:!0,receiveWhilePending:!0}),gi=Ye("hsdata",{sendToPending:!0,receiveWhilePending:!0,maxPayloadBytes:65536}),yi=Ye("hsready",{sendToPending:!0,receiveWhilePending:!0,maxPayloadBytes:131072}),P=new Map,K=sn(256),_e=!1,ne=(w=!1,k)=>{let Q=new Set([D()]);for(let[Ue,Ze]of Ne)q(Ze)&&Q.add(ot(Ue));if(w)for(let[Ue,Ze]of P)Ue!==k&&Q.add(Ze);return Q},de=(w,k=!1)=>{if(l===void 0||x(w))return!1;let Q=ne(k,w),Ue=Ne.get(w)?.userId??_?.getPeerUserId(w)??K.get(w)??w;return!Q.has(Ue)&&Q.size>=l},He=w=>{let k=Ne.get(w)?.userId??_?.getPeerUserId(w)??K.get(w);return le(A())||le(w)?!1:k!==void 0&&de(w,!0)?(_e=!0,!1):!0},je=(w,k,Q)=>{if(ie(w,!0)!==k)return;let Ue=Q===Ss,Ze=Ue?Gn:Hr;if(Ue)_?.markPeerBanned(w);else{_e=!0;let nt=Ne.get(w)?.userId??_?.getPeerUserId(w);nt&&K.set(w,nt)}let st=Ue?f?.getBanReason(ot(w))??f?.getBanReason(w):void 0;_t.clearPeer(w,Ze),Re?.clearPeer(w),P.delete(w),yi.send({ok:!1,err:Q,...st!==void 0?{reason:st}:{}},{target:w}).catch(Qe).finally(()=>{ie(w,!0)===k&&kt(w,k,Ze)})},Xe=(w,k)=>le(w)?(je(w,k,Ss),!1):l===void 0||x(w)?!0:de(w,!0)?(je(w,k,Gr),!1):(P.set(w,ot(w)),!0),Ke=(w,k)=>{_t.clearPeer(w,k),P.delete(w)},ft=(w,k)=>{if(w&&typeof w=="object"&&w.ok===!0){if(_t.getPeer(k)&&!T(k)&&!le(k)&&!de(k)){bt().stageHandshakeUserState(k,w,()=>{!B()&&_t.getPeer(k)&&at("",k)});return}at("",k);return}at(w,k)},yt=(w,k,Q)=>{if(Q&&ie(w,!0)!==Q)return;let Ue=Ne.get(w);if(!Ue||!Bu(Ue.session))return;if(Ue.userId=k.userId,U(),le(w)||le(k.userId))throw _?.markPeerBanned(w),Gn;let Ze=Ue.deferredReady;delete Ue.deferredReady,Ue.session={...Ue.session,verified:!0},_?.setPeerSignPublicKey(w,k.peerPubKey),Ze!==void 0&&queueMicrotask(()=>{let st=Ne.get(w);st&&rt(st)&&(!Q||ie(w,!0)===Q)&&ft(Ze,w)})},Rt={get selfId(){return A()},appId:o,initialRoomId:a,password:c,...l===void 0?{}:{maxUsers:l},getRoomId:()=>R,setEffectiveRoomId:ct,getLocalEndpointIdentity:()=>ue,getLocalUserIdentity:()=>lt,getPeerUserId:ot,getKnownPeerUserId:ee,getUserPeerIds:Pe,setPeerUserId:pe,getActivePeerIds:()=>se(!1),getDirectActivePeerIds:()=>De(!0),getAllPeerIds:()=>se(!0),isPeerActive:x,getPeerHandle:ie,kickPeer:(w,k)=>X(w,void 0,k),emitError:Y,makeInternalAction:Ye,deliverRawData:(w,k)=>{le(w)||We(w,k)},getRolesProvider:()=>f,getScaleProvider:()=>_,activateVirtualPeer:(w,k)=>{if(!I()||le(w)||de(w,!0))return k.close?.(),!1;if(T(w))return k.close?.(),!0;let Q=Ne.get(w),Ue=q(Q),Ze=Q?.userId??_?.getPeerUserId(w)??w,st=!Ue&&N(Ze,w)===0;if(!Q)Ne.set(w,{session:{phase:"virtual-only",virtual:k},userId:Ze,emittedUserId:Ze});else switch(Q.userId=Ze,Q.session.phase){case"virtual-only":Q.session.virtual!==k&&Q.session.virtual.close?.(),Q.session={phase:"virtual-only",virtual:k};break;case"virtual-upgrading":Q.session.virtual!==k&&Q.session.virtual.close?.(),Q.session={...Q.session,virtual:k};break;case"direct-pending":Q.session={phase:"virtual-upgrading",virtual:k,peer:Q.session.peer,transport:Q.session.transport,verified:Q.session.verified},Q.emittedUserId=Ze;break;case"direct-active":break;default:St(Q.session)}return U(),Ue||Ie(w,Ze,st),!0},deactivateVirtualPeer:(w,k)=>{if(T(w))return;let Q=Ne.get(w);if(!Q||!yd(Q.session))return;let Ue=In(k,Ni),Ze=Q.emittedUserId??Q.userId??_?.getPeerUserId(w)??w,st=Q.session.virtual;Q.session.phase==="virtual-upgrading"?(Q.session={phase:"direct-pending",peer:Q.session.peer,transport:Q.session.transport,verified:Q.session.verified},delete Q.emittedUserId):Ne.delete(w),st.close?.();let nt=N(Ze,w)===0;U(),H(w)||Et(w,Ue),Fe(w,!0,nt,Ze)},purgeBannedUserState:w=>{Re?.purgeBannedUser(w)},onRolesChanged:U,onPeerActivated:(w,k)=>W(w,k,()=>we(!0)),onPeerDeactivated:Z,onRoomIdChanged:be,onLeave:he},ht=z0({endpointIdentityP:ue,appId:o,roomId:ut??a,getUserIdentity:()=>lt,onVerified:yt}),_t=V0({selfIdP:Ee,onPeerHandshake:ht.run,onHandshakeError:(w,k)=>{k===Gn||le(w)||Y({code:"handshake-failed",peerId:w,message:yn(k,"handshake failed"),cause:k})},deferResponderReady:l!==void 0,sendHandshakeData:(w,k,Q)=>gi.send(w,{target:k,...Q===void 0?{}:{metadata:Q}}),sendHandshakeReady:(w,k)=>yi.send(w,{target:k}),onLocalHandshakePassed:(w,k)=>le(w)?(je(w,k,Ss),!1):de(w)?(je(w,k,Gr),!1):!0,acquireAdmissionSlot:(w,k)=>ie(w,!0)!==k||B()?!1:Xe(w,k),beforeSendHandshakeReady:(w,k)=>ie(w,!0)===k&&!le(w)&&Re?Re.prepareHandshakeReady(w):void 0,onActivate:(w,k)=>{if(le(w)){P.delete(w),X(w,k,Gn);return}if(de(w)){je(w,k,Gr);return}let Q=Ne.get(w);if(P.delete(w),!Q||!Bu(Q.session)||Q.session.peer!==k)return;let Ue=Q.session.phase==="virtual-upgrading",Ze=Q.session.phase==="virtual-upgrading"?Q.session.virtual:null,st=Q.userId??w;Q.userId=st,delete Q.deferredReady;let nt=!Ue&&N(st,w)===0;Q.session={phase:"direct-active",peer:k,transport:Q.session.transport},Ze?.close?.(),U(),_?.addDirectPeer(w,k),G(w,k),k.setHandlers({signal:Lt=>{ie(w,!1)===k&&ii.send(Lt,{target:w}).catch(Qe)}}),Ue?(J(w,Q,st),Re?.onPeerJoined(w,st,!0)):(Q.emittedUserId=st,Ie(w,st,nt))},onFailure:(w,k,Q)=>{if(P.delete(w),Q===Gn){je(w,k,Ss);return}X(w,k,Q)}}),Xt,Gt,Ft=null;if(p)try{let w=p.setup(Rt,ut);f=w.provider,Xt=w.api}catch(w){Ft={error:w},ye({code:"plugin-failed",plugin:"roles",message:yn(w,"roles setup failed"),cause:w})}if(m&&!Ft)try{let w=m.setup(Rt);_=w.provider,Gt=w.api}catch(w){Ft={error:w},ye({code:"plugin-failed",plugin:"scale",message:yn(w,"scale setup failed"),cause:w})}let tn=Ft?Promise.reject(Ft.error):Jt([ue,lt,...ut?[ut]:[]]).then(Qe);tn.catch(Qe),_&&!Ft&&bt();let at=(w,k)=>{if(!B()){if(w&&typeof w=="object"&&w.ok===!1){if(!_t.getPeer(k)||T(k))return;if(w.err==="room full"){_t.clearPeer(k,Hr),Y({code:"room-full",peerId:k,message:Gr}),kt(k,ie(k,!0),Hr);return}if(w.err==="peer banned"){let Q=typeof w.reason=="string"&&w.reason.length<=512?w.reason:void 0;_t.clearPeer(k,Gn),Y(hg(Q,k)),X(k,ie(k,!0),Gn);return}}_t.receiveReady(k)}};ii.onMessage((w,{peerId:k})=>{ie(k,!1)?.signal(w)}),Qs.onMessage((w,{peerId:k})=>{Le.receiveStreamMeta(w,k)}),Cs.onMessage((w,{peerId:k})=>kt(k,void 0,Mf)),gi.onMessage((w,{peerId:k,metadata:Q})=>{B()||_t.receiveData(w,k,Q)}),yi.onMessage((w,{peerId:k})=>{if(B())return;let Q=Ne.get(k);if(!Q||!rt(Q)){Q&&Bu(Q.session)&&!Q.session.verified&&_t.getPeer(k)&&(Q.deferredReady=w);return}ft(w,k)}),n((w,k)=>{if(!I()){w.destroy();return}if(!He(k)){w.destroy();return}let Q=Ne.get(k);if(Q)switch(Q.session.phase){case"virtual-only":Re?.clearPeer(k);break;case"direct-pending":case"virtual-upgrading":{let st=Q.session.peer;if(st===w)return;let nt=Oe("peer replaced");st.destroy(),Ke(k,nt),Re?.clearPeer(k);let Lt=Ne.get(k);Lt&&ie(k,!0)===st&&me(k,Lt);break}case"direct-active":{let st=Q.session.peer;if(st===w)return;let nt=Oe("peer replaced");st.destroy(),Ke(k,nt);let[Lt,en,zt]=dt(k);Et(k,nt),Fe(k,Lt,en,zt),_?.removeDirectPeer(k,st,nt);break}default:St(Q.session)}let Ue=x0(w,()=>{let st=Ne.get(k)?.session;return!!(st&&st.phase!=="virtual-only"&&st.transport===Ue)}),Ze=Ne.get(k);Ze?.session.phase==="virtual-only"?(delete Ze.deferredReady,Ze.session={phase:"virtual-upgrading",virtual:Ze.session.virtual,peer:w,transport:Ue,verified:!1}):Ne.set(k,{session:{phase:"direct-pending",peer:w,transport:Ue,verified:!1}}),_t.addPeer(k,w),w.setHandlers({data:st=>{ie(k,!0)===w&&!le(k)&&(_?.handleFrame(k,st)||We(k,st))},stream:st=>{le(k)||Le.receiveRemoteStream(k,st)},close:()=>kt(k,w,Vr),error:st=>{Qn("peer",st),ie(k,!0)===w&&j(k,st),kt(k,w,st)}}),_t.start(k,w)}),dg&&(et=hA(()=>{rn().catch(Qe)}));let ln={ready:tn,makeAction:$e,makeState:((w,k,Q)=>bt().makeState(w,k,Q)),makeUserState:((w,k,Q)=>bt().makeUserState(w,k,Q)),leave:rn,ping:async w=>{let k=Date.now();return await Yt.request("",{target:w}),Date.now()-k},getSelf:async()=>{let[w,k]=await Tt();return{peerId:A(),userId:w.userId,identityPersistence:w.persistence??"none",roomId:k?.roomId??R,baseRoomId:k?.baseRoomId??a,isAdmin:k?.isAdmin??!1,roles:k?.roles??[]}},getPeers:()=>iu(se(!1).map(w=>{let k=ie(w,!1),Q=!!k;return[w,{userId:ot(w),connection:k?k.connection:null,direct:Q,hops:Q?1:_?.getRoute(w)?.hops??2,roles:[...Me(w)]}]})),getUsers:()=>{if(M)return M;let w=D(),k={};for(let Ue of se(!1)){let Ze=ot(Ue);w&&Ze===w||(k[Ze]??={peerIds:[],roles:Me(Ze)}).peerIds.push(Ue)}let Q={};for(let[Ue,Ze]of Wr(k))Q[Ue]=Object.freeze({peerIds:Object.freeze(Ze.peerIds),roles:Object.isFrozen(Ze.roles)?Ze.roles:Object.freeze([...Ze.roles])});return M=Object.freeze(Q),M},addStream:(w,k={})=>Le.addStream(w,k,Qs.send),removeStream:(w,k={})=>{Le.removeStream(w,k.target)},replaceTrack:(w,k,Q={})=>Le.replaceTrack(w,k,Q.target),...Xt,...Gt,onPeerJoin:(w,k)=>Ae(w,k,()=>se(!1).map(Q=>[{peerId:Q,userId:ot(Q),roles:[...Me(Q)]}])),onPeerLeave:Ce,onUserJoin:(w,k)=>te(w,k,()=>{let Q=D(),Ue=[],Ze=new Set;for(let st of se(!1)){let nt=ot(st);(!Q||nt!==Q)&&!Ze.has(nt)&&(Ze.add(nt),Ue.push([{userId:nt,peerId:st,roles:[...Me(st)]}]))}return Ue}),onUserLeave:xe,onPeerStream:Le.onPeerStream,onError:ce};return Ki(ln,["onPeerJoin","onPeerLeave","onUserJoin","onUserLeave","onPeerStream","onError",...Xt?["onRoleChange"]:[]]),[ln,{localEndpointP:ue,effectiveRoomIdP:ut,hasSetupFailed:()=>C,getScaleProvider:()=>_,setOnScaleTargetsChanged:w=>{_?.setOnTargetsChanged(w)},canConnectPeer:He,emitError:w=>{B()||ze(w)}}]};var _d=5333,pA=[233,533,1333],mA=(n,e)=>{let t={...n};for(let[i,s]of Wr(e))s!==void 0&&(t[i]=s);return t},vd=(n,e)=>{let t=n.get(e);return t||(t=new Map,n.set(e,t)),t},iy=({defaultConfig:n,announceWarmupIntervalsMs:e,init:t,subscribe:i,announce:s})=>{let r=vu(),o=new Map;return((a,c,...l)=>{if(!a)throw Oe("config map required");if(l.length>0&&l[0]!==void 0)throw Oe("joinRoom takes 2 arguments; register error listeners via room.onError(fn)");let u=n?mA(n,a):a,{appId:d}=u;if(!d)throw tu("appId");if(!c)throw tu("roomId");if(u.maxReceiveBytes!==void 0&&!fi(u.maxReceiveBytes))throw Gs("maxReceiveBytes");if(u.maxUsers!==void 0&&!fi(u.maxUsers))throw Gs("maxUsers");xu(u);let h=o.get(d)?.get(c);if(h?.phase==="occupied")throw Oe(`already joined room "${c}" for appId "${d}"`);h?.phase==="leaving"&&h.finalizeCleanup();let p={phase:"active"},m="unconfirmed",b=c,g,y=Qe,S=Qe,L=Qe,E=()=>p.phase!=="active",C=new Map,R=[],f=U=>va(Kn,d,U),_=U=>{let V=o.get(d);if(!V)return;let O=V.get(c);if(O&&U(O)&&V.delete(c),b!==c){let F=V.get(b);F&&U(F)&&V.delete(b)}V.size===0&&o.delete(d)},M=()=>{if(p.phase!=="left"){p={phase:"left",relaysStopped:!1},y=Qe,_(U=>U.phase==="occupied"&&U.room===B||U.phase==="leaving"&&U.finalizeCleanup===M);for(let U of C.values())U.connectedPeer&&!U.connectedPeer.isDead&&U.connectedPeer.destroy(),U.answeringPeer&&!U.answeringPeer.isDead&&U.answeringPeer.destroy(),Fi(U),Da(U),U.connection={phase:"disconnected"};C.clear(),L()}},A=U=>{for(let V of U)V.announce.phase==="active"&&(V.announce.timer=It(V.announce.timer))},D=[],[B,I]=ny(U=>{y=U},(U,V=!0)=>{if(p.phase==="left")return;let O=C.get(U);O?.connectedPeer&&ld(O,O.connectedPeer),ei(C),V&&S()},M,{clientId:r,appId:d,roomId:c,...u.password===void 0?{}:{password:u.password},...u.maxUsers===void 0?{}:{maxUsers:u.maxUsers},...u.use===void 0?{}:{use:u.use},...u.identity===void 0?{}:{identity:u.identity},...u.maxReceiveBytes===void 0?{}:{maxReceiveBytes:u.maxReceiveBytes},onBeforeLeave:()=>{p.phase==="active"&&(p={phase:"leaving-flush"}),A(D);let U=vd(o,d),V={phase:"leaving",finalizeCleanup:M},O=U.get(c);if((!O||O.phase!=="occupied"||O.room===B)&&U.set(c,V),b!==c){let F=U.get(b);(!F||F.phase!=="occupied"||F.room===B)&&U.set(b,V)}}});try{let U=I.localEndpointP.then(ee=>ee.peerId);U.catch(Qe);let V=ee=>{p.phase!=="left"&&I.emitError(ee)},O={config:u,appId:d,roomId:c,peerId:""},F=I.effectiveRoomIdP?.then(ee=>{if(b=ee,O.roomId=ee,ee!==c&&p.phase==="active"){let N=vd(o,d),J=N.get(ee);J?.phase==="leaving"&&J.finalizeCleanup(),N.has(ee)||N.set(ee,{phase:"occupied",room:B})}return ee});F?.catch(Qe);let W=ee=>{let N=F?F.then(ee):ee(c);return N.catch(Qe),N},G=W(ee=>ba(f(ee))),Z=Jt([F??Promise.resolve(c),U]).then(([ee,N])=>(g=N,O.peerId=N,ba(va(f(ee),N))));Z.catch(Qe);let Se=W(ee=>Ag(u.password??"",d,ee)),be=ee=>async(N,J,pe)=>({type:N.type,sdp:await ee(Se,N.sdp,T0(N.type,J,pe))}),qe=be(Rg),he=be(Eg),oe=!1,Ae=!1,{checkout:Te,getOffers:Ce,claimLeased:Ve,reclaimLeased:te,destroy:ae}=I0(()=>ud(!0,u)),xe=async(ee,N,J)=>{let pe=await ee.getOffer();if(!pe||pe.type!=="offer")throw Oe("failed to get offer for peer");return(await he(pe,N,J)).sdp},re=(ee,N)=>{if(E()){ee.destroy();return}let J=eo(C,N);if(J.connectedPeer&&J.connectedPeer!==ee){if(cd(J.connectedPeer)!=="stale"){ee.destroy();return}La(J)}R0(J,ee),y(ee,N),Fi(J),ee.isDead&&J.connectedPeer===ee&&(ld(J,ee),ei(C))},ce=!!u.passive,ze=Qe,Y=Qe;S=()=>{ze(),!(ce||!oe||Ae)&&(Ae=!0,queueMicrotask(()=>{Ae=!1,p.phase==="active"&&Y()}))};let ye=(ee,N)=>{if(p.phase==="left")return;let J=C.get(N);J?.connectedPeer===ee&&(La(J),ei(C),S())},{handleMessage:ue,registerSignalPeer:Ee,dialPeer:ct}=C0({appId:d,getRoomId:()=>b,config:u,peerStates:C,getRootTopicPlaintext:()=>f(b),rootTopicP:G,selfTopicP:Z,toPlain:qe,toCipher:he,isLeaving:E,onError:V,checkoutOffers:Te,claimLeasedOffer:Ve,reclaimLeasedOffer:te,encryptOffer:xe,initPeer:ud,connectPeer:re,disconnectPeer:ye,announceIntervals:R,announceIntervalMs:_d,getSelfIdNow:()=>g,selfIdP:U,onPeerDiscovered:ee=>{I.canConnectPeer(ee)&&I.getScaleProvider()?.notePeerDiscovered(ee)},shouldConnectPeer:(ee,N)=>I.canConnectPeer(ee)&&(I.getScaleProvider()?.shouldConnectPeer(ee,N)??!0)});ze=()=>{!E()&&!ce&&I.getScaleProvider()?.syncTargets()};let Ne=t(u);D=(Array.isArray(Ne)?Ne:[Ne]).map(ee=>{let N=Promise.resolve(ee);return N.catch(Qe),{rawItem:ee,relayP:N,leaseReleased:!1,subscription:{phase:"booting"},announce:{phase:"waiting"},gen:0,intervalMs:_d,attempts:0,errors:0,initial:"pending"}});let lt=ee=>{ee.leaseReleased||(ee.leaseReleased=!0,l0(ee.rawItem))};L=()=>{if(!(p.phase==="left"&&p.relaysStopped)){p={phase:"left",relaysStopped:!0},A(D);for(let ee of D){let N=ee.subscription;ee.subscription={phase:"closed"},ee.gen+=1,ee.announce={phase:"closed"},N.phase==="subscribed"&&N.unsub(),N.phase!=="subscribing"&&lt(ee)}ae()}};let ut=D.length,q=ee=>{m==="error-reported"||I.hasSetupFailed()||E()||(m="error-reported",queueMicrotask(()=>{!E()&&!I.hasSetupFailed()&&V({code:"relay-failed",message:yn(ee,"all signaling relays failed"),appId:d,roomId:b,...ee!==void 0?{cause:ee}:{}})}))},Mt=ee=>{m==="unconfirmed"&&ut>0&&D.every(N=>N.subscription.phase==="boot-failed")&&q(ee)},rt=(ee,N)=>{switch(ee.subscription.phase){case"booting":case"subscribing":ee.subscription={phase:"boot-failed"},Mt(N);return;case"subscribed":case"closed":case"boot-failed":return;default:St(ee.subscription)}};D.forEach(ee=>{let N=ee.relayP[Vs];typeof N=="function"&&N().then(J=>{J&&rt(ee,J)})});let ot=D.map(async(ee,N)=>{let J,pe;try{[J,pe]=await Jt([G,Z])}catch{return ee.subscription={phase:"closed"},lt(ee),Qe}if(E())return ee.subscription={phase:"closed"},lt(ee),Qe;let T;try{T=await ee.relayP}catch(x){return rt(ee,x),lt(ee),Qe}if(E())return ee.subscription={phase:"closed"},lt(ee),Qe;ee.subscription={phase:"subscribing"};try{let x=await i(T,J,pe,ue(N),ie=>U.then(se=>Ce(ie,(we,De)=>xe(we,se,De))),O,ie=>Ee(N,ie)),H=ie=>ie.subscription.phase==="closed";return E()||H(ee)?(x(),ee.subscription={phase:"closed"},lt(ee),Qe):(ee.subscription={phase:"subscribed",unsub:x},m==="unconfirmed"&&(m="healthy"),x)}catch(x){return ee.subscription={phase:"boot-failed"},lt(ee),Mt(x),Qe}});return ce||Jt([G,Z]).then(([ee,N])=>{if(E())return;let J=(T,x)=>!E()&&T.announce.phase==="active"&&T.gen===x,pe=async(T,x,H,ie)=>{if(!J(x,ie))return;let se,we=x.initial==="pending";try{se=await s(T,ee,N,O),x.errors=0,we&&(x.initial="succeeded")}catch(Ge){if(E()||x.announce.phase==="closed")return;if(x.errors===0&&u.relayConfig?.warnOnRelayFailure!==!1&&Vn(`announce failed - ${yn(Ge,"")}`),x.errors+=1,we){x.initial="failed";let z=D.some(Me=>Me.initial==="succeeded"),le=ut>0&&D.every(Me=>Me.subscription.phase==="boot-failed"||Me.announce.phase!=="waiting"&&Me.initial!=="pending");!z&&le&&q(Ge)}}if(!J(x,ie))return;if(typeof se=="number")R[H]=se,x.intervalMs=se;else if(typeof se=="object"&&se!==null){if("stopAnnouncing"in se){x.announce={phase:"closed"};return}x.intervalMs=se.nextAnnounceMs,oe||=se.reannounceOnDisconnect===!0}let De=x.attempts++,me=e?e[De]:pA[De]??(De===3&&typeof se=="object"?_d:void 0),ve=typeof me=="number"?Math.min(x.intervalMs,me):x.intervalMs,Pe=setTimeout(()=>{x.announce.phase==="active"&&x.announce.timer===Pe&&(x.announce.timer=null),pe(T,x,H,ie)},ve);Ot(Pe),x.announce.phase==="active"?x.announce.timer=Pe:clearTimeout(Pe)};Y=()=>{A(D),D.forEach((T,x)=>{if(T.subscription.phase!=="subscribed"||T.announce.phase==="closed")return;let H=++T.gen;T.attempts=0,T.announce={phase:"active",timer:null},T.relayP.then(ie=>{ie&&J(T,H)&&pe(ie,T,x,H)},Qe)})},ot.forEach((T,x)=>{let H=D[x];H&&T.then(ie=>{if(E()||ie===Qe||H.announce.phase!=="waiting")return;let{gen:se}=H;H.announce={phase:"active",timer:null},H.relayP.then(we=>{we&&J(H,se)&&pe(we,H,x,se)},Qe)},Qe)})},Qe),ce||I.setOnScaleTargetsChanged(ee=>{if(!E())for(let N of ee)ct(N)}),vd(o,d).set(c,{phase:"occupied",room:B}),B}catch(U){throw p={phase:"left",relaysStopped:!1},L(),B.leave().catch(Qe),U}})};var gA=6e4,ku=(n,e,t,i)=>({kind:e,appId:n.appId,roomId:n.roomId,rootTopic:t,selfTopic:i,peerId:n.peerId}),xd=({defaultConfig:n,announceWarmupIntervalsMs:e,steadyAnnounceIntervalMs:t=gA,reannounceOnDisconnect:i=!0,init:s,subscribeTopic:r,publishTopic:o})=>iy({...n===void 0?{}:{defaultConfig:n},...e===void 0?{}:{announceWarmupIntervalsMs:e},init:s,subscribe:async(a,c,l,u,d,h,p)=>{let m=!1,b=(L,E)=>{if(!m)try{Promise.resolve(o(a,L,E,ku(h,"signal",c,l))).catch(Qe)}catch{}},g=(L,E)=>{if(!m)return u(L,E,b)},y=await r(a,l,g,ku(h,"self",c,l)),S;try{S=await r(a,c,g,ku(h,"root",c,l))}catch(L){throw m=!0,y(),L}return p?.(b),()=>{m||(m=!0,y(),S())}},announce:async(a,c,l,u)=>{let d=await o(a,c,{peerId:u.peerId},ku(u,"announce",c,l));return typeof d=="number"?d:typeof d=="object"&&d!==null?"stopAnnouncing"in d?d:{nextAnnounceMs:d.nextAnnounceMs??t,reannounceOnDisconnect:d.reannounceOnDisconnect??i}:{nextAnnounceMs:t,reannounceOnDisconnect:i}}});var Td=Object.freeze,Ts=0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2fn,Ba=0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n,dy=0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n,py=0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n,_A=Td({p:Ts,n:Ba,h:1n,a:0n,b:7n,Gx:dy,Gy:py}),mi=32,sy=n=>n instanceof Uint8Array||ArrayBuffer.isView(n)&&n.constructor.name==="Uint8Array"&&n.BYTES_PER_ELEMENT===1,Hn=(n,e,t="")=>{if(sy(n)&&(e===void 0||n.length===e))return n;let i=sy(n),s=e!==void 0?` of length ${e}`:"",r=i?`length=${n.length}`:`type=${typeof n}`,o=(t?`"${t}" `:"")+"expected Uint8Array"+s+", got "+r;throw i?new RangeError(o):new TypeError(o)},ry=(n,e)=>{if(typeof n!="boolean")throw new TypeError(`"${e}" expected boolean, got type=${typeof n}`);return n},vA=n=>Uint8Array.from(n),bd=(n,e,t)=>vA(Hn(n,t,e)),my=(n,e)=>n.toString(16).padStart(e,"0"),xA=Array.from({length:256},(n,e)=>my(e,2)),gy=n=>{let e=[],t="";for(let i of Hn(n))e.push(xA[i]),e.length===4096&&(t+=e.join(""),e.length=0);return t+e.join("")},yy=n=>{let e="hex invalid";if(typeof n!="string")throw new TypeError(e);if(n.length%2||!/^[\da-f]*$/i.test(n))throw new RangeError(e);let t=new Uint8Array(n.length/2);for(let i=0,s=0;i<t.length;i++,s+=2){let r=n.charCodeAt(s),o=n.charCodeAt(s+1);t[i]=((r&15)+(r>>6)*9)*16+(o&15)+(o>>6)*9}return t},oy=()=>{let n=globalThis?.crypto?.subtle;if(n)return n;throw new Error("crypto.subtle must be defined, consider polyfill")},io=(...n)=>{let e=0;for(let s of n)e+=Hn(s).length;let t=new Uint8Array(e),i=0;for(let s of n)t.set(s,i),i+=s.length;return t},Ed=(n=mi)=>{if(typeof n!="number")throw new TypeError('"len" expected number, got '+typeof n);if(!Number.isSafeInteger(n)||n<0)throw new RangeError('"len" expected non-negative safe integer, got '+n);let e=globalThis?.crypto;if(typeof e?.getRandomValues!="function")throw new Error("crypto.getRandomValues must be defined, consider polyfill");return e.getRandomValues(new Uint8Array(n))},SA=BigInt,ka=(n,e,t,i="bad number: out of range")=>{if(typeof n!="bigint")throw new TypeError("bad number: expected bigint, got "+typeof n);if(e<=n&&n<t)return n;throw new RangeError(i)},pt=(n,e=Ts)=>(n%=e)>=0n?n:e+n,Vu=n=>pt(n,Ba),MA=(n,e)=>{if(n===0n)throw new Error("invert: expected non-zero number");if(e<=1n)throw new Error("invert: expected modulus > 1, got "+e);let t=pt(n,e),i=e,s=0n,r=1n;for(;t!==0n;){let a=i/t,c=i-t*a,l=s-r*a;i=t,t=c,s=r,r=l}if(i!==1n)throw new Error("invert: does not exist");return pt(s,e)},_y=n=>{let e=TA[n];if(typeof e!="function")throw new Error("hashes."+n+" not set");return e},ay=(n,e,t)=>Hn(_y(n)(e,t),mi,"digest"),cy=async(n,e,t)=>Hn(await _y(n)(e,t),mi,"digest");var Sd=n=>{if(n instanceof Es)return n;throw new TypeError("Point expected")},Md="bad point: not on curve",vy=n=>pt(pt(n*n)*n+7n),ly=n=>ka(n,0n,Ts),Oa=n=>ka(n,1n,Ts),xy=n=>ka(n,1n,Ba),Gu=n=>!(n&1n),bA=n=>Uint8Array.of(Gu(n)?2:3),Sy=n=>{let e=vy(Oa(n)),t=1n;for(let i=e,s=(Ts+1n)/4n;s>0n;s>>=1n)s&1n&&(t=t*i%Ts),i=i*i%Ts;if(pt(t*t)!==e)throw new Error("sqrt invalid");return new Es(n,Gu(t)?t:pt(-t),1n)},Es=class n{static BASE;static ZERO;X;Y;Z;constructor(e,t,i){this.X=ly(e),this.Y=Oa(t),this.Z=ly(i),Td(this)}static CURVE(){return _A}static fromAffine(e){let{x:t,y:i}=e;return t===0n&&i===0n?no:new n(t,i,1n)}static fromBytes(e){Hn(e);let t=e.length,i=e[0],s=zu(e,1,33);try{if(t===33&&(i===2||i===3)){let r=Sy(s);return i===3?r.negate():r}if(t===65&&i===4)return new n(s,zu(e,33,65),1n).assertValidity()}catch{throw new Error(Md)}throw new Error(Md)}static fromHex(e){return n.fromBytes(yy(e))}get x(){return this.toAffine().x}get y(){return this.toAffine().y}equals(e){let{X:t,Y:i,Z:s}=this,{X:r,Y:o,Z:a}=Sd(e);return pt(t*a)===pt(r*s)&&pt(i*a)===pt(o*s)}is0(){return this.Z===0n}negate(){return new n(this.X,pt(-this.Y),this.Z)}double(){return this.add(this)}add(e){let{X:t,Y:i,Z:s}=this,{X:r,Y:o,Z:a}=Sd(e),c=0n,l=7n,u=0n,d=0n,h=0n,p=pt(l*3n),m=pt(t*r),b=pt(i*o),g=pt(s*a),y=pt(t+i),S=pt(r+o);y=pt(y*S),S=pt(m+b),y=pt(y-S),S=pt(t+s);let L=pt(r+a);return S=pt(S*L),L=pt(m+g),S=pt(S-L),L=pt(i+s),u=pt(o+a),L=pt(L*u),u=pt(b+g),L=pt(L-u),h=pt(c*S),u=pt(p*g),h=pt(u+h),u=pt(b-h),h=pt(b+h),d=pt(u*h),b=pt(m+m),b=pt(b+m),g=pt(c*g),S=pt(p*S),b=pt(b+g),g=pt(m-g),g=pt(c*g),S=pt(S+g),m=pt(b*S),d=pt(d+m),m=pt(L*S),u=pt(y*u),u=pt(u-m),m=pt(y*b),h=pt(L*h),h=pt(h+m),new n(u,d,h)}subtract(e){return this.add(Sd(e).negate())}multiply(e,t=!0){if(ry(t,"safe"),!t&&e===0n)return no;if(xy(e),e===1n)return this;if(this.equals(so))return NA(e).p;let i=no,s=no,r=this;for(let o=0;t?o<256:e>0n;o++)e&1n?i=i.add(r):t&&(s=s.add(r)),r=r.double(),e>>=1n;return i}multiplyUnsafe(e){return this.multiply(e,!1)}toAffine(){let{X:e,Y:t,Z:i}=this;if(i===0n)return{x:0n,y:0n};if(i===1n)return{x:e,y:t};let s=MA(i,Ts);if(pt(i*s)!==1n)throw new Error("inverse invalid");return{x:pt(e*s),y:pt(t*s)}}assertValidity(){if(this.is0())throw new RangeError("bad point: ZERO");let{x:e,y:t}=this.toAffine();if(Oa(e),Oa(t),pt(t*t)!==vy(e))throw new RangeError(Md);return this}toBytes(e=!0){ry(e,"isCompressed");let{x:t,y:i}=this.assertValidity().toAffine(),s=ts(t);return e?io(bA(i),s):io(Uint8Array.of(4),s,ts(i))}toHex(e){return gy(this.toBytes(e))}},so=new Es(dy,py,1n),no=new Es(0n,1n,0n);Es.BASE=so;Es.ZERO=no;var wA=(n,e,t)=>so.multiply(e,!1).add(n.multiply(t,!1)).assertValidity(),$s=n=>SA("0x"+(gy(n)||"0")),zu=(n,e,t)=>$s(n.subarray(e,t)),ts=n=>yy(my(ka(n,0n,2n**256n),mi*2)),AA=n=>{let e=$s(Hn(n,mi,"secret key"));return ka(e,1n,Ba,"invalid secret key: outside of range")};var uy="SHA-256",TA={hmacSha256Async:async(n,e)=>{Hn(n,void 0,"key");let t=oy(),i=bd(e,"message");try{let s={name:"HMAC",hash:uy,length:n.length*8},r=await t.importKey("raw",n,s,!1,["sign"]);return new Uint8Array(await t.sign("HMAC",r,i))}finally{i.fill(0)}},hmacSha256:void 0,sha256Async:async n=>new Uint8Array(await oy().digest(uy,Hn(n,void 0,"message"))),sha256:void 0};var EA=n=>{if(n=n===void 0?Ed(48):n,Hn(n),n.length<48||n.length>1024)throw new RangeError("expected 48-1024b");let e=pt($s(n),Ba-1n);return ts(e+1n)},RA=n=>e=>{let t=EA(e);return{secretKey:t,publicKey:n(t)}};var My=n=>Uint8Array.from("BIP0340/"+n,e=>e.charCodeAt(0)),wd=(n,...e)=>{let t=ay("sha256",My(n));return ay("sha256",io(t,t,...e))},Ad=(n,...e)=>cy("sha256Async",My(n)).then(t=>cy("sha256Async",io(t,t,...e))),Rd=n=>{let e=AA(n),t=so.multiply(e),{x:i,y:s}=t.assertValidity().toAffine(),r=Gu(s)?e:Vu(-e),o=ts(i);return{d:r,px:o}},Cd=n=>Vu($s(n)),by=(...n)=>Cd(wd("challenge",...n)),wy=async(...n)=>Cd(await Ad("challenge",...n)),Ay=n=>Rd(n).px,CA=RA(Ay),Ty=(n,e,t)=>{let i=bd(n,"message"),{px:s,d:r}=Rd(e);return{m:i,px:s,d:r,a:bd(t,"auxRand",mi)}},Ey=n=>{let e=Cd(n);if(e===0n)throw new Error("sign failed: k is zero");let{px:t,d:i}=Rd(ts(e));return{rx:t,k:i}},Ry=(n,e,t,i)=>io(e,ts(Vu(n+t*i))),Cy="invalid signature produced",PA=(n,e,t=Ed(mi))=>{let{m:i,px:s,d:r,a:o}=Ty(n,e,t),a=ts(r^$s(wd("aux",o))),{rx:c,k:l}=Ey(wd("nonce",a,s,i)),u=Ry(l,c,by(c,s,i),r);if(!Iy(u,i,s))throw new Error(Cy);return u},IA=async(n,e,t=Ed(mi))=>{let{m:i,px:s,d:r,a:o}=Ty(n,e,t),a=ts(r^$s(await Ad("aux",o))),{rx:c,k:l}=Ey(await Ad("nonce",a,s,i)),u=Ry(l,c,await wy(c,s,i),r);if(!await Ly(u,i,s))throw new Error(Cy);return u},LA=(n,e)=>n instanceof Promise?n.then(e):e(n),Py=(n,e,t,i)=>{let s=Hn(n,64,"signature"),r=Hn(e,void 0,"message"),o=Hn(t,mi,"publicKey"),a,c,l,u;try{let d=$s(o);a=Sy(d),c=Oa(zu(s,0,mi)),l=xy(zu(s,mi,64)),u=io(ts(c),o,r)}catch{return!1}return LA(i(u),d=>{try{let{x:h,y:p}=wA(a,l,Vu(-d)).toAffine();return!(!Gu(p)||h!==c)}catch{return!1}})},Iy=(n,e,t)=>Py(n,e,t,by),Ly=async(n,e,t)=>Py(n,e,t,wy),Pd=Td({keygen:CA,getPublicKey:Ay,sign:PA,verify:Iy,signAsync:IA,verifyAsync:Ly}),DA=()=>{let n=[],e=so,t=e;for(let i=0;i<33;i++){t=e,n.push(t);for(let s=1;s<128;s++)t=t.add(e),n.push(t);e=t.double()}return n},hy,fy=(n,e)=>{let t=e.negate();return n?t:e},NA=n=>{let e=hy||(hy=DA()),t=no,i=so;for(let s=0;s<33;s++){let r=Number(n&255n);n>>=8n,r>128&&(r-=256,n+=1n);let o=s*128,a=o+Math.abs(r)-1,c=s%2!==0,l=r<0;r===0?i=i.add(fy(c,e[o])):t=t.add(fy(l,e[a]))}if(n!==0n)throw new Error("invalid wnaf");return{p:t,f:i}};var UA="EVENT",FA=60,Dy=Uint8Array.prototype.toHex,Id=typeof Dy=="function"?n=>Dy.call(n):n=>Array.from(n,e=>e.toString(16).padStart(2,"0")).join(""),Ny=()=>Math.floor(Date.now()/1e3),Uy=()=>Math.max(0,Ny()-FA),Ld=()=>{let{secretKey:n,publicKey:e}=Pd.keygen();return{secretKey:n,pubkey:Id(e)}},Dd=n=>{let e=2166136261;for(let t=0;t<n.length;t++)e=Math.imul(e^n.charCodeAt(t),16777619);return(e>>>0)%1e4+2e4},Fy=async(n,e,t)=>{let i={kind:Dd(n),tags:[["x",n]],created_at:Ny(),content:e,pubkey:t.pubkey},s=new Uint8Array(await crypto.subtle.digest("SHA-256",Wt(Dt([0,i.pubkey,i.created_at,i.kind,i.tags,i.content]))));return Dt([UA,{...i,id:Id(s),sig:Id(await Pd.signAsync(s,t.secretKey))}])};var OA=n=>{throw Oe(`unreachable: ${String(n)}`)},ro=n=>(n!==null&&clearTimeout(n),null),Hu=Kf(n=>n.socket,n=>{Bd(n),n.close?.()}),BA=5,Oy=250,oo=6e4,By=9e5,Ud=5333,za=new Map,ao=new WeakMap,Fd=Jf(),Ln=new WeakMap,ky=(n,e)=>`${n}\0${e}`,kA=n=>{let e=za.get(n);return e?e.signer??=Ld():Ld()},Va=n=>{let e=ao.get(n);if(!e)return{phase:"healthy"};if(e.phase==="cooldown"&&Date.now()>=e.untilMs){let t={phase:"probation",lastDelayMs:e.delayMs};return ao.set(n,t),t}return e},zA=n=>{let e=Va(n);switch(e.phase){case"retired":return By;case"healthy":{let t=oo;return ao.set(n,{phase:"cooldown",delayMs:t,untilMs:Date.now()+t}),t}case"cooldown":case"probation":{let t=e.phase==="cooldown"?e.delayMs:e.lastDelayMs,i=Math.min(Math.max(oo,t*2),By);return ao.set(n,{phase:"cooldown",delayMs:i,untilMs:Date.now()+i}),i}default:return OA(e)}},VA=n=>{Va(n).phase==="probation"&&ao.set(n,{phase:"healthy"})},Vy=n=>{let e=Va(n);return e.phase==="cooldown"?Math.max(0,e.untilMs-Date.now()):0},Nd=n=>({nextAnnounceMs:n}),GA={stopAnnouncing:!0},HA=n=>Va(n).phase==="retired"?!1:(ao.set(n,{phase:"retired"}),Hu.evict(n),Bd(n),n.close?.(),!0),Od=n=>{n.flushWaiters.forEach(e=>e()),n.flushWaiters.clear()},Bd=n=>{let e=Ln.get(n);e&&(e.flushTimer=ro(e.flushTimer),e.retryTimer=ro(e.retryTimer),e.sync={phase:"unsynced"},Od(e),Ln.delete(n))},WA=(n,e,t)=>{let i=Ln.get(n);i||(i={subIds:[],topics:new Map,flushTimer:null,flushWaiters:new Set,sync:{phase:"unsynced"},retryTimer:null,retryMs:Ud},Ln.set(n,i));let s=i.topics.get(e),r=!s;s||(s=new Set,i.topics.set(e,s)),s.add(t),(r||i.sync.phase==="unsynced")&&Gy(n,i)},XA=(n,e,t)=>{let i=Ln.get(n);if(!i)return!1;let s=i.topics.get(e);return!s||!s.delete(t)?!1:s.size>0?!0:(i.topics.delete(e),delete Fd.forRelay(n)[e],i.topics.size===0?(i.subIds.forEach(r=>n.send(Dt(["CLOSE",r]))),Bd(n),!0):(Gy(n,i),!0))},Gy=(n,e)=>{e.flushTimer===null&&(e.flushTimer=setTimeout(()=>{e.flushTimer=null;try{Hy(n)}finally{Od(e)}},0))},qA=n=>{let e=Ln.get(n);return!e||e.flushTimer===null?Promise.resolve():new Promise(t=>{e.flushWaiters.add(t)})},Hy=n=>{let e=Ln.get(n);if(!e||e.topics.size===0)return;e.flushTimer=ro(e.flushTimer),e.retryTimer=ro(e.retryTimer);let t=[...e.topics.keys()],i=[],s=Uy();for(let a=0;a<t.length;a+=Oy)i.push(t.slice(a,a+Oy));for(;e.subIds.length>i.length;){let a=e.subIds.pop();a&&n.send(Dt(["CLOSE",a]))}let r=new Set,o=Date.now();i.forEach((a,c)=>{let l=e.subIds[c]??=Ms(64);r.add(l),n.send(Dt(["REQ",l,{kinds:[...new Set(a.map(Dd))],since:s,"#x":a}]))}),e.sync={phase:"awaiting-eose",pendingSubIds:r,requestedAt:o},Od(e)},Wy=n=>{let e=Ln.get(n);if(e&&e.topics.size>0&&!n.isClosed){if(Vy(n)>0){Yy(n,!0);return}Hy(n),Xy(n)}},Xy=n=>{Object.entries(Fd.forRelay(n)).forEach(([e,{payload:t,getSigner:i}])=>{qy(n,e,t,!0,i)})},zy=(n,e)=>{let t=Va(n);if(t.phase==="retired"||n.isClosed)return e?GA:void 0;let i=t.phase==="cooldown"?Math.max(0,t.untilMs-Date.now()):0;return i>0||n.socket?.readyState!==1?e?Nd(Math.max(oo,i)):void 0:null},qy=async(n,e,t,i,s)=>{let r=zy(n,i);if(r!==null)return r;let o=await Fy(e,i?Dt({...Rn(t),nonce:Ms(8)}):t,s()),a=zy(n,i);return a!==null?a:i&&!Ln.get(n)?.topics.has(e)?Nd(oo):(n.send(o),i?Nd(oo):void 0)},Yy=(n,e)=>{let t=Ln.get(n);if(!t||t.topics.size===0||n.isClosed||t.retryTimer!==null&&!e)return;let i=e?Vy(n):t.retryMs;t.retryMs=Math.min(t.retryMs*2,oo),t.sync.phase==="synced"&&(t.sync={phase:"unsynced"}),t.retryTimer=ro(t.retryTimer),t.retryTimer=setTimeout(()=>{t.retryTimer=null,Wy(n)},Math.max(i,Ud)),Ot(t.retryTimer)},$y=xd({init:n=>Yf(n,YA,BA,!0).map(e=>{let t=Hu.register(e,()=>{let i=$f(e,s=>{let r=Rn(s);if(!Array.isArray(r))return;let[o,a,c,l]=r;if(o!=="EVENT"){if(o==="CLOSED"&&!Ln.get(i)?.subIds.includes(a))return;let u=`${Kn}: relay failure from ${i.url} - `,d=o==="CLOSED"&&typeof c=="string"?c:l,h=o==="OK"&&c===!1,p=(h||o==="CLOSED")&&d?.startsWith("rate-limited:"),m=h&&d?.startsWith("duplicate:"),b=d&&/^(blocked|restricted|auth-required|pow):/.test(d);if(o==="OK"&&c===!0&&VA(i),(h||o==="CLOSED")&&b&&!HA(i))return;if(p)zA(i);else if(o==="EOSE"){let g=Ln.get(i);if(g&&g.sync.phase==="awaiting-eose"&&g.sync.pendingSubIds.delete(a)&&g.sync.pendingSubIds.size===0){let{requestedAt:y}=g.sync;g.retryTimer=ro(g.retryTimer),g.retryMs=Ud,g.sync={phase:"synced"},Date.now()-y>=1e3&&Xy(i)}}o==="CLOSED"&&!b&&Yy(i,!!p),!m&&n.relayConfig?.warnOnRelayFailure!==!1&&(o==="NOTICE"?console.warn(u+a):(h||o==="CLOSED")&&console.warn(u+d));return}if(c&&typeof c=="object"&&"content"in c){let u=Ln.get(i);if(u?.subIds.includes(a)&&c.tags){let d=c.tags.find(h=>Array.isArray(h)&&h[0]==="x");if(d?.[1]){let h=d[1];u.topics.get(h)?.forEach(p=>{p(h,c.content)})}}}},()=>Wy(i));return i});return Hu.lease(t,t.ready)}),subscribeTopic:(n,e,t,i)=>{let s=ky(i.rootTopic,i.selfTopic),r=za.get(s);r?r.refs+=1:za.set(s,{refs:1,signer:null});let o=!1,a=(l,u)=>{t(l,u)};WA(n,e,a);let c=()=>{if(o)return;o=!0;let l=za.get(s);l&&(l.refs<=1?za.delete(s):l.refs-=1),XA(n,e,a)};return i.kind==="root"?qA(n).then(()=>c):c},publishTopic:(n,e,t,{kind:i,rootTopic:s,selfTopic:r})=>{let o=typeof t=="string"?t:Dt(t),a=ky(s,r),c=()=>kA(a);return i==="announce"&&Ln.get(n)?.topics.has(e)&&(Fd.forRelay(n)[e]={payload:o,getSigner:c}),qy(n,e,o,i==="announce",c)}}),Jy=()=>Hu.getSockets(),YA=["wss://freelay.sovbit.host","wss://nos.lol","wss://nostr-01.yakihonne.com","wss://nostr.0x7e.xyz","wss://nostr.21crypto.ch","wss://nostr.2h2o.io","wss://nostr.azzamo.net","wss://nostr.bitcoiner.social","wss://nostr.hifish.org","wss://nostr.myshosholoza.co.za","wss://nostr.relay.hedwig.sh","wss://nostr.sathoarder.com","wss://nostr.tac.lol","wss://nostr.thebiglake.org","wss://nostr.twinkle.lol","wss://nostrelay.circum.space","wss://relay.froth.zone","wss://relay.fundstr.me","wss://relay.guggero.org","wss://relay.mostro.network","wss://relay.nmail.li","wss://relay.nostr.com","wss://relay.nostrfeed.com","wss://relay.nostrhub.fr","wss://relay.notoshi.win","wss://relay.piazza.today","wss://relay.primal.net","wss://relay.snort.social","wss://relay2.angor.io","wss://yabu.me"];var Ky=12,$A="trainstation-party-game/connection-test-2";function kd(n,e,t){let i={appId:$A};window.__TEST_RELAYS__&&(i.relayConfig={urls:window.__TEST_RELAYS__});let s=$y(i,"room-"+n),r=s.makeAction("welcome"),o=s.makeAction("input"),a=s.makeAction("state"),c=null,l=null,u=!1,d=!1,h=m=>Promise.resolve(m).catch(()=>{}),p=[];return e?(p.push(s.onUserJoin(({userId:m})=>{let b=t.guestJoined(m);h(r.send({slot:b},{target:m}))},{replay:!0})),p.push(s.onUserLeave(({userId:m})=>t.guestLeft(m))),p.push(o.onMessage((m,{userId:b})=>t.input(b,m)))):(p.push(r.onMessage((m,{userId:b,peerId:g})=>{l=b,c=g,t.welcome(m.slot)})),p.push(a.onMessage((m,{userId:b})=>{b===l&&t.state(m)})),p.push(s.onUserLeave(({userId:m})=>{m===l&&(l=c=null,t.hostLeft())}))),p.push(s.onError(m=>{m.code==="peer-connect-failed"&&(d=!0)})),{sendState(m){u||!Object.keys(s.getPeers()).length||(u=!0,h(a.send(m)).then(()=>u=!1))},sendInput(m){l&&h(o.send(m,{target:l}))},blocked:()=>d,relayUp:()=>Object.values(Jy()).some(m=>m.readyState===1),async info(){let m=s.getPeers(),b=c||Object.keys(m)[0];if(!b||!m[b])return null;let g={ping:null,path:"?"};try{g.ping=Math.round(await Promise.race([s.ping(b),new Promise((y,S)=>setTimeout(S,2500))]))}catch{}try{let y=await m[b].connection.getStats(),S;if(y.forEach(L=>{L.type==="transport"&&L.selectedCandidatePairId&&(S=y.get(L.selectedCandidatePairId))}),S||y.forEach(L=>{L.type==="candidate-pair"&&L.nominated&&L.state==="succeeded"&&(S=L)}),S){let L=y.get(S.localCandidateId),E=y.get(S.remoteCandidateId);g.path=[L,E].some(C=>C?.candidateType==="srflx"||C?.candidateType==="relay")?"INTERNET":"WIFI"}}catch{}return g},leave(){return p.forEach(m=>m()),h(s.leave())}}}var n_="BCDFGHJKLMNPQRSTVWXZ",i_=n=>document.getElementById(n),co=i_("ui"),Ks=co.getContext("2d"),lo=eg(i_("game")),Yu=new Image;Yu.src="ui.png";var Wa=270,Zs=480,uo=!1,s_={false:{title:16,host:150,join:222,note:410,card:88,box:8,foot:362,slots:112,keys:184},true:{title:48,host:230,join:306,note:510,card:128,box:40,foot:460,slots:160,keys:236}},Ht=s_[!1];function r_(){uo=innerHeight/innerWidth>1.95,Zs=uo?585:480,Ht=s_[uo],co.width=Wa,co.height=Zs;let n=Math.min(innerWidth/Wa,innerHeight/Zs);co.style.width=Wa*n+"px",co.style.height=Zs*n+"px"}addEventListener("resize",r_);r_();var Xd=[],cn=(n,e,t,i)=>{let s=go.s[n];Ks.drawImage(Yu,s[0],s[1],s[2],s[3],e,t,s[2],s[3]),i&&Xd.push([e,t,s[2],s[3],i])};function Wn(n,e,t,i){let s=go.s[n],r=go.w[n],o=n==="big"?r-4:r-2,a=Math.round(t-(e.length-1)*o/2-r/2);for(let c of e){let l=go.ch.indexOf(c);l>=0&&Ks.drawImage(Yu,s[0]+l*r,s[1],r,s[3],a,i,r,s[3]),a+=o}}var ti="title",ni="",Oi="",qn=null,js=!1,is=-1,ns="",Rs=!1,Wu=null,o_=0,Hd=0,ho=null,Xu=0,Kt=new Map,Ga=new Map,Xn=null,qd=0,Yd={get:n=>{try{return sessionStorage.getItem(n)}catch{return null}},set:(n,e)=>{try{e===null?sessionStorage.removeItem(n):sessionStorage.setItem(n,e)}catch{}}},qu=n=>({x:n%4*2-3,z:Math.floor(n/4)*2-2,d:0,m:0,h:0,to:null}),$d=(n,e)=>({x:Math.max(-pa.x,Math.min(pa.x,n)),z:Math.max(-pa.z,Math.min(pa.z,e))}),a_=()=>{let n=Qd(0,"L");return n.addData(location.origin+location.pathname+"#"+ni),n.make(),n},c_=()=>{for(let n=0;n<Ky;n++)if(!Kt.has(n))return n;return-1};function l_(n){js=!0,ni=n||Array.from(crypto.getRandomValues(new Uint32Array(4)),e=>n_[e%20]).join(""),Yd.set("host",ni),Wu=a_(),Kt.clear(),Ga.clear(),is=0,Xn=null,Kt.set(0,qu(0)),ti="play",Rs=!0,ns="",qn=kd(ni,!0,{guestJoined(e){let t=Ga.get(e);if((t===void 0||Kt.has(t)&&Kt.get(t).who!==e)&&(t=c_(),t<0)){let i=[...Kt].reverse().find(([,s])=>s.bot);if(!i)return-1;t=i[0]}return Ga.set(e,t),Kt.set(t,{...qu(t),who:e}),t},guestLeft(e){let t=Ga.get(e);Kt.get(t)?.who===e&&Kt.delete(t)},input(e,t){let i=Kt.get(Ga.get(e));!i||i.who!==e||!Array.isArray(t)||(i.to=Array.isArray(t[0])?$d(Number(t[0][0])||0,Number(t[0][1])||0):null,i.h=(Number(t[1])||0)&255)}})}function u_(n){js=!1,ni=n,is=-1,Xn=null,Kt.clear(),ti="wait",ns="",o_=performance.now(),Wu=a_(),Rs=!1,qn=kd(ni,!1,{welcome(e){if(e<0){ns="full";return}is=e,ti="play",ns="",Hd=performance.now()},hostLeft(){ns="left"},state(e){Hd=performance.now(),ns="";let t=new Set;for(let[i,s,r,o,a,c]of e){t.add(i);let l=Kt.get(i)||qu(i);l.x=s,l.z=r,l.d=o,l.m=a,l.h=c,Kt.set(i,l)}for(let i of[...Kt.keys()])t.has(i)||Kt.delete(i)}})}async function Zy(){Yd.set("host",null),history.replaceState(null,"",location.pathname);let n=qn;qn=null,Kt.clear(),is=-1,ti="title",Oi="",ho=null,Xn=null,await n?.leave()}var JA=()=>{let n;for(;(n=c_())>=0;)Kt.set(n,{...qu(n),bot:!0,next:0})},KA=n=>{let e=co.getBoundingClientRect();return[(n.clientX-e.left)*Wa/e.width,(n.clientY-e.top)*Zs/e.height]},zd=null,h_=async()=>{try{(!zd||zd.released)&&(zd=await navigator.wakeLock?.request("screen"))}catch{}};addEventListener("pointerdown",n=>{n.preventDefault(),h_();let[e,t]=KA(n);for(let[i,s,r,o,a]of[...Xd].reverse())if(e>=i&&e<i+r&&t>=s&&t<s+o){a();return}if(ti==="play"&&!Rs){let i=lo.floorAt(n.clientX,n.clientY);i&&(Xn=$d(i.x,i.z),lo.mark(Xn))}},{passive:!1});document.addEventListener("touchmove",n=>n.preventDefault(),{passive:!1});addEventListener("contextmenu",n=>n.preventDefault());document.addEventListener("visibilitychange",()=>{!document.hidden&&qn&&h_()});function ZA(n,e){let t=Kt.get(is);t&&(t.to=Xn,t.h=qd&255);for(let i of Kt.values()){i.bot&&e>i.next&&(i.next=e+1500+Math.random()*3e3,i.to=$d(i.x+(Math.random()-.5)*9,i.z+(Math.random()-.5)*9),Math.random()<.3&&(i.h=i.h+1&255));let s=i.to?i.to.x-i.x:0,r=i.to?i.to.z-i.z:0,o=Math.hypot(s,r),a=n*4.5;if(i.m=o>.05?1:0,i.m){let c=Math.min(1,a/o);i.x+=s*c,i.z+=r*c,i.d=Math.atan2(s,r)}}}var Ha=n=>Math.round(n*100)/100,jy="",Qy=0;setInterval(()=>{if(qn)if(js)qn.sendState([...Kt].map(([n,e])=>[n,Ha(e.x),Ha(e.z),Ha(e.d),e.m,e.h]));else{let n=[Xn&&[Ha(Xn.x),Ha(Xn.z)],qd&255],e=JSON.stringify(n);(e!==jy||++Qy>15)&&(jy=e,Qy=0,qn.sendInput(n))}},66);setInterval(async()=>{let n=qn;if(!n||ti!=="play")return;let e=await n.info();qn===n&&(ho=e)},2e3);function Js(n,e){cn("box",7,Ht.foot-66),Wn("ink",n,133,Ht.foot-58),e&&Wn("ink",e,133,Ht.foot-40)}function jA(n){if(Ks.clearRect(0,0,Wa,Zs),Xd=[],!!Yu.complete)if(ti==="title")cn("title",13,Ht.title),cn("host",31,Ht.host,()=>l_()),cn("join",31,Ht.join,()=>{Oi="",ti="type"}),cn("box",7,Ht.note),Wn("ink","2-12 PHONES, ONE ROOM",133,Ht.note+8),Wn("ink","ONE HOSTS, THE REST JOIN",133,Ht.note+25);else if(ti==="type"){cn("box",7,Ht.box+(uo?40:20)),Wn("ink","TYPE THE CODE FROM",133,Ht.box+(uo?48:28)),Wn("ink","THE HOST'S PHONE",133,Ht.box+(uo?65:45));for(let t=0;t<4;t++)cn("slot",27+t*55,Ht.slots),Oi[t]&&Wn("big",Oi[t],51+t*55,Ht.slots+9);[...n_].forEach((t,i)=>{let s=11+i%5*50,r=Ht.keys+Math.floor(i/5)*49;cn("key",s,r,()=>{Oi.length<4&&(Oi+=t)}),Wn("big",t,s+22,r+2)});let e=Ht.keys+200;cn("back",8,e+6,()=>{ti="title"}),cn("del",78,e,()=>{Oi=Oi.slice(0,-1)}),Oi.length===4&&cn("go",156,e,()=>u_(Oi))}else if(ti==="wait"){cn("title",13,Ht.title);let e=(n-o_)/1e3;ns==="full"?Js("THIS ROOM IS FULL","12 PLAYERS IS THE MOST"):qn.blocked()?Js("THIS WIFI MAY BLOCK PHONES","TRY A HOTSPOT"):e>12&&!qn.relayUp()?Js("NO INTERNET CONNECTION","NEEDED ONLY TO JOIN"):e>25?Js("CAN'T FIND ROOM "+ni,"IS THE HOST'S SCREEN ON?"):Js("LOOKING FOR ROOM "+ni,".".repeat(1+Math.floor(e*2)%3)),cn("back",100,Ht.foot,Zy)}else{cn("box",7,Ht.box),Wn("ink","ROOM "+ni+"   "+Kt.size+"/12",133,Ht.box+8),Wn("ink",ho?(ho.ping??"?")+" MS  "+ho.path+"  "+Xu+" FPS":Xu+" FPS",133,Ht.box+25);let e=Ht.box+56;if(cn("back",8,e,Zy),cn("qr",192,e,()=>{Rs=!Rs}),js&&!Rs&&cn("bots",94,e,JA),Rs){cn("card",7,Ht.card+18,()=>{Rs=!1}),Wn("ink","SCAN WITH THE CAMERA",133,Ht.card+28);let t=Wu.getModuleCount(),i=Math.floor(190/(t+8)),s=(t+8)*i,r=Math.round(133-s/2),o=Ht.card+46;Ks.fillStyle="#fff",Ks.fillRect(r,o,s,s),Ks.fillStyle="#000";for(let a=0;a<t;a++)for(let c=0;c<t;c++)Wu.isDark(a,c)&&Ks.fillRect(r+(c+4)*i,o+(a+4)*i,i,i);Wn("big",ni,133,Ht.card+242),Wn("ink","TAP TO PLAY",133,Ht.card+284)}else!js&&ns==="left"?Js("THE HOST LEFT","WAITING FOR THEM..."):!js&&n-Hd>3e3&&Js("THE HOST IS PAUSED","WAITING..."),cn("hop",182,Zs-98,()=>{qd++})}}var Wd=performance.now(),Vd=0,Gd=Wd;function f_(n){let e=Math.min(.1,(n-Wd)/1e3);if(Wd=n,Vd++,n-Gd>1e3&&(Xu=Math.round(Vd*1e3/(n-Gd)),Vd=0,Gd=n),js&&qn&&ZA(e,n),Xn&&Kt.has(is)){let t=Kt.get(is);Math.hypot(Xn.x-t.x,Xn.z-t.z)<.15&&lo.mark(null)}Xn||lo.mark(null),lo.render(Kt,is,e),jA(n),requestAnimationFrame(f_)}requestAnimationFrame(f_);var e_=location.hash.slice(1).toUpperCase(),t_=Yd.get("host");/^[A-Z]{4}$/.test(e_)?u_(e_):t_&&l_(t_);addEventListener("hashchange",()=>{let n=location.hash.slice(1).toUpperCase();/^[A-Z]{4}$/.test(n)&&n!==ni&&location.reload()});"serviceWorker"in navigator&&isSecureContext&&navigator.serviceWorker.register("sw.js").catch(()=>{});window.__game={players:Kt,world:lo,get me(){return is},get code(){return ni},get screen(){return ti},get stats(){return ho},get fps(){return Xu},get note(){return ns}};})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

@noble/secp256k1/index.js:
  (*! noble-secp256k1 - MIT License (c) 2019 Paul Miller (paulmillr.com) *)
*/
