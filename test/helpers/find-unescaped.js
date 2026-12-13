'use strict';

const SINK=/(?:innerHTML|outerHTML)\s*\+?=(?!=)|insertAdjacentHTML\s*\(/g;
// skip a string/template/comment starting at i, return end index (exclusive) or i if none
function skipStr(s,i){
  const c=s[i];
  if(c==="'"||c==='"'){let j=i+1;while(j<s.length&&s[j]!==c){if(s[j]==='\\')j++;j++;}return j+1;}
  if(c==='`'){return scanTpl(s,i).end;}
  if(c==='/'&&s[i+1]==='/'){let j=s.indexOf('\n',i);return j<0?s.length:j;}
  if(c==='/'&&s[i+1]==='*'){return s.indexOf('*/',i)+2;}
  return i;
}
function scanTpl(s,i){ // s[i]=='`'
  const exprs=[];let j=i+1;
  while(j<s.length){
    if(s[j]==='\\'){j+=2;continue;}
    if(s[j]==='`')return{end:j+1,exprs};
    if(s[j]==='$'&&s[j+1]==='{'){
      let d=1,k=j+2;const st=k;
      while(k<s.length&&d>0){const e=skipStr(s,k);if(e!==k){k=e;continue;}if(s[k]==='{')d++;else if(s[k]==='}')d--;k++;}
      exprs.push({start:st,end:k-1});j=k;continue;
    }
    j++;
  }
  throw new Error('unterminated template');
}
function rhsEnd(s,i,isCall){ // from i scan to ; at depth0 or closing ) for call
  let d=0;
  while(i<s.length){
    const e=skipStr(s,i);if(e!==i){i=e;continue;}
    const c=s[i];
    if('([{'.includes(c))d++;
    else if(')]}'.includes(c)){if(d===0)return i;d--;}
    else if(c===';'&&d===0)return i;
    else if(c==='\n'&&d===0&&!isCall){/* continue: multiline */}
    i++;
  }
  return i;
}
let flags=[];let edits;
function isWrapped(txt){
  const pre='oasisEscapeHtml(';
  if(!txt.startsWith(pre)||!txt.endsWith(')'))return false;
  let d=0,i=pre.length-1;
  for(;i<txt.length;){const e=skipStr(txt,i);if(e!==i){i=e;continue;}if(txt[i]==='(')d++;else if(txt[i]===')'){d--;if(d===0)return i===txt.length-1;}i++;}
  return false;
}
function declRegion(s,name){const m=new RegExp('(?:const|let|var)\\s+'+name+'\\s*=\\s*').exec(s);if(!m)return null;const st=m.index+m[0].length;return[st,rhsEnd(s,st,false)];}
function processRegion(s,a,b,file,seen){
  // find templates in [a,b)
  let i=a;
  while(i<b){
    const e=skipStr(s,i);
    if(e!==i){
      if(s[i]==='`'){
        const t=scanTpl(s,i);
        for(const x of t.exprs){
          const txt=s.slice(x.start,x.end).trim();
          if(txt.includes('`')){processRegion(s,x.start,x.end,file,seen);continue;}
          if(/^[\w.]*\.join\(/.test(txt)||/^[A-Za-z_$][\w$]*$/.test(txt)&&declRegion(s,txt)&&/[`<]/.test(s.slice(...declRegion(s,txt)))){
            const id=txt.match(/^[A-Za-z_$][\w$]*/)[0];const r=declRegion(s,id);
            flags.push(file+': html-ish expr "'+txt.slice(0,60)+'"'+(r?' (decl processed)':''));
            if(r&&!seen.has(r[0])){seen.add(r[0]);processRegion(s,r[0],r[1],file,seen);}
            continue;
          }
          const mm=/^this\.(\w+)\(\)$/.exec(txt);
          if(mm){const re=new RegExp('^\\s+(?:async\\s+)?'+mm[1]+'\\s*\\([^)]*\\)\\s*\\{','m');const q=re.exec(s);if(q){let st2=q.index+q[0].length,d=1,k=st2;while(k<s.length&&d>0){const e2=skipStr(s,k);if(e2!==k){k=e2;continue;}if(s[k]==='{')d++;else if(s[k]==='}')d--;k++;}if(!seen.has(st2)){seen.add(st2);processRegion(s,st2,k,file,seen);}flags.push(file+': method '+mm[1]+' processed');continue;}}
          if(/\.length$/.test(txt))continue;
          if(/^\w+\s*\(/.test(txt)||/this\.\w+\(/.test(txt)||/\(.*=>/.test(txt)) flags.push(file+': call expr "'+txt.slice(0,70)+'"');
          if(isWrapped(txt))continue;
          if(/^\d+$/.test(txt)||/^(true|false)$/.test(txt))continue;
          edits.push([x.start,'oasisEscapeHtml(']);edits.push([x.end,')']);
          // attribute urls
          const before=s.slice(Math.max(0,x.start-14),x.start);
          if(/(href|src|action|formaction)\s*=\s*["']?$/i.test(before))flags.push(file+': URL attr "'+txt.slice(0,60)+'"');
        }
        i=t.end;continue;
      }
      i=e;continue;
    }
    i++;
  }
}

/**
 * Finds interpolations that reach innerHTML / outerHTML / insertAdjacentHTML without oasisEscapeHtml().
 * Returns { unescaped: [{ line, text }], flags: [...] }. Template parts that build markup themselves
 * (nested templates, .join(), this._method() bodies, plain numbers) are followed, not reported.
 */
function findUnescaped(s) {
  s = s.replace(/\r\n/g, '\n');
  edits = []; flags = [];
  const seen = new Set(); let m; SINK.lastIndex = 0;
  const file = 'x';
  while ((m = SINK.exec(s))) {
    const isCall = m[0].startsWith('insertAdjacentHTML');
    let st = m.index + m[0].length, end;
    if (isCall) {
      let d = 0, i = st;
      while (i < s.length) { const e = skipStr(s, i); if (e !== i) { i = e; continue; } if (s[i] === ',' && d === 0) { i++; break; } i++; }
      st = i; end = rhsEnd(s, st, true);
    } else end = rhsEnd(s, st, false);
    const t = s.slice(st, end).trim();
    if (/^[A-Za-z_$][\w$.]*$/.test(t)) { flags.push('identifier rhs ' + t); const r = declRegion(s, t); if (r && !seen.has(r[0])) { seen.add(r[0]); processRegion(s, r[0], r[1], file, seen); } continue; }
    processRegion(s, st, end, file, seen);
  }
  const unescaped = [...new Set(edits.filter(e => e[1] === 'oasisEscapeHtml(').map(e => e[0]))]
    .map(p => ({ line: s.slice(0, p).split('\n').length, text: s.slice(p, p + 60) }));
  return { unescaped, flags };
}

module.exports = { findUnescaped };
