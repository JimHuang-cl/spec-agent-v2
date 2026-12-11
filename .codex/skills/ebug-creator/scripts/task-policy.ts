export type TitleTagDecision={includeQt:boolean;reason:string;userMessageRef:string;userMessage:string};
// Filing project label is authoritative. Legacy qt/decisions remain historical data only.
export function qtTitleGaps(project:unknown,title:string,_historicalDecision?:TitleTagDecision):string[]{
 if(typeof project!=='string')return ['Filing project required for Qt tag'];
 const qt=/(?:^|[^a-z0-9])qt(?:$|[^a-z0-9])/i.test(project)&&!/(?:non|not)[\s_-]*qt\b/i.test(project);
 const tags=title.match(/\[qt\]/gi)??[];
 if(!qt)return tags.length?['Non-Qt filing project must not carry [Qt]']:[];
 if(tags.length!==1||tags[0]!=='[Qt]')return ['Qt filing project requires [Qt] exactly once'];
 return / - \[(?:AIAgent|AIFound)\](?:\[AIFound\])?(?:\[RD Filed\])?\[Qt\]/.test(title)
  ?[]:['[Qt] must immediately follow origin/RD tags'];
}
export function conciseScopeGaps(description:string):string[]{
 const scope=description.replace(/\r\n/g,'\n').split('Reproducibility / Scope:\n')[1]?.split('\n\n')[0];
 if(!scope)return ['Concise Scope missing'];
 if(scope.length>300||scope.split('\n').length>2||/\b(?:limitation|not tested|pending|unknown capacity)\b/i.test(scope))return ['Scope should contain only observed N/M, build and tested scope; put technical limitations in MD'];
 const counts=scope.match(/\b(\d+)\/(\d+)\b/);if(!counts||Number(counts[2])<1||Number(counts[1])>Number(counts[2])||! /\b\d+\.\d+\.\d+/ .test(scope))return ['Scope requires actual N/M and build, never invented counts'];return [];
}

/** Current compact layout; original bytes are never rewritten by validation. */
export function compactPresentationGaps(description:string,source:string,policy?:'concise-zh-v1'):string[]{
 if(!policy||source==='rd-pm')return [];
 const gaps:string[]=[],text=description.replace(/\r\n/g,'\n');
 const section=(h:string)=>text.split(h+':\n')[1]?.split('\n\n')[0]??'';
 const summary=section('Summary').split('\n');
 if(summary.length!==2||!/^實際：.*\p{Script=Han}/u.test(summary[0])||!/^預期：.*\p{Script=Han}/u.test(summary[1]))gaps.push('Summary requires Chinese 實際／預期 on two lines');
 const pre=section('Preconditions').split('\n');if(pre.length<1||pre.length>4||pre.some(l=>!l.startsWith('- ')||l.length>400))gaps.push('Preconditions requires 1–4 concise bullet lines; retain necessary setup');
 const scope=section('Reproducibility / Scope'),lines=scope.split('\n'),counts=scope.match(/\b(\d+)\/(\d+)\b/);
 const unmeasured=/^- (?:not measured|not tested|untested)\b/i.test(lines[0]);
 const measured=!!counts&&+counts[2]>=1&&+counts[1]<=+counts[2]&&/\b\d+\.\d+\.\d+/.test(scope)&&!unmeasured;
 const explicitUntested=!counts&&unmeasured&&/\b(?:build (?:unverified|unknown)|\d+\.\d+\.\d+)\b/i.test(scope);
 if(lines.length>2||lines.some(l=>!l.startsWith('- '))||scope.length>550||(!measured&&!explicitUntested))gaps.push('Scope requires at most two bullets with observed N/M and build, or explicit unmeasured status and build known/unknown; never invent counts');
 return gaps;
}
