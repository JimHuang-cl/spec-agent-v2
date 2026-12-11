import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {localizationTitleGaps,type LocalizationTitleContext} from './localization-tags.ts';
import {qtTitleGaps} from './task-policy.ts';
import {sideEffectTitleGaps,type RegressionTitleContext} from './side-effect.ts';

export type TitleContext = RegressionTitleContext & LocalizationTitleContext & { product: string; version: string; project?: string; source?: string; originPolicy?: 'exclusive-v1'|'legacy-v1' };
export function specAgentPrefix({product,version,source,originPolicy}: TitleContext): string {
  if (!product.trim() || !version.trim()) throw new Error('Title product/version required');
  return `${product === 'PowerDirector' && source !== 'rd-pm' ? `PDR${version}` : `${product} ${version}`} - ${originPolicy==='exclusive-v1'&&source==='exploration'?'[AIFound]':'[AIAgent]'}`;
}
export function validateSpecAgentTitle(title: string, context: TitleContext): string {
  if(context.project!==undefined){const gaps=qtTitleGaps(context.project,title);if(gaps.length)throw Error(gaps.join('; '));}
  if(context.originPolicy==='exclusive-v1'){
    const tag=context.source==='exploration'?'[AIFound]':'[AIAgent]',other=context.source==='exploration'?'[AIAgent]':'[AIFound]',prefix=specAgentPrefix(context);
    if(!title?.startsWith(prefix)||(title.split(tag).length-1)!==1||title.includes(other)||title.includes('[Agent Filed]'))throw Error('Exclusive origin tag required: '+tag+' immediately after product/version; never both');
    if(context.source==='rd-pm'&&!title.startsWith(prefix+'[RD Filed]'))throw Error('RD transfer requires [RD Filed]');
    return prefix;
  }
  if(context.originPolicy!==undefined&&context.originPolicy!=='legacy-v1')throw Error('Unknown origin policy');
  if (!title || (title.match(/\[AIAgent\]/g) ?? []).length !== 1) throw new Error('Short Description requires [AIAgent] exactly once');
  const prefix=specAgentPrefix(context);
  if (!title.startsWith(prefix)) throw new Error(`Short Description must start with ${prefix}`);
  if (title.includes('[Agent Filed]')) throw new Error('Obsolete [Agent Filed] tag');
  const found=(title.match(/\[AIFound\]/g) ?? []).length;
  if (found > 1 || (found && !title.startsWith(prefix+'[AIFound]'))) throw new Error('[AIFound] must occur once immediately after [AIAgent]');
  if (context.source === 'exploration' && found !== 1) throw new Error('Exploration requires [AIFound] in addition to [AIAgent]');
  if (context.source && context.source !== 'exploration' && found) throw new Error('[AIFound] is only for exploration');
  if (context.source === 'rd-pm' && !title.startsWith(prefix+'[RD Filed]')) throw new Error('RD transfer requires [AIAgent][RD Filed]');
  return prefix;
}

/** Check only the opening QA tag sequence, allowing established adjacent tags. */
export function freshQaTitleSpacingGaps(title:string,context:TitleContext):string[]{
  if(context.source==='rd-pm')return [];
  const prefix=specAgentPrefix(context);
  if(!title.startsWith(prefix))return ['New QA title must start with '+prefix];
  const rest=title.slice(prefix.length);
  const module=rest.replace(/^(?:\[(?:AIFound|Qt|HDR|DMT|L10N|UI|UX|Quality|Performance|SideEffect|Side Effect|8 Langs|Strapi|SEO|Spec Update)\])+/u,'');
  return /^ [^\s\[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/u.test(module)?[]:['Use exactly one space between the final QA tag and module'];
}

export function freshQaReleaseGaps(context:TitleContext):string[]{
  if(context.source==='rd-pm'||context.product!=='PowerDirector')return [];
  return /^\d+\.\d+\.\d+(?![\s\S])/u.test(context.version)?[]
    :['PDR QA requires a confirmed release Version (e.g. 25.0.11); do not derive it from a full Build'];
}

export function newWorkRequested(value:unknown):boolean{
  if(value!==undefined&&typeof value!=='boolean')throw Error('newWork must be a JSON boolean');
  return value===true;
}

// Bundled offline checker for all ebug-creator source modes. No mutation.
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const file=process.argv[2];
    if (!file) throw new Error('Usage: spec-agent-title.ts config.json (ebugTarget, shortDescription, source?)');
    const config=JSON.parse(fs.readFileSync(file,'utf8'));
    const context={...config.ebugTarget,project:config.ebugTarget?.project??'',source:config.source,originPolicy:config.originPolicy,fullBuild:config.fullBuild,versionComparison:config.versionComparison,localization:config.localization};
    validateSpecAgentTitle(config.shortDescription,context);
    if(newWorkRequested(config.newWork)){
      const gaps=[...freshQaTitleSpacingGaps(config.shortDescription,context),...freshQaReleaseGaps(context),...sideEffectTitleGaps(config.shortDescription,context),...localizationTitleGaps(config.shortDescription,context)];
      if(gaps.length)throw Error(gaps.join('; '));
    }
    process.stdout.write('Spec Agent title OK\n');
  } catch(e) {process.stderr.write((e instanceof Error ? e.message : String(e))+'\n');process.exitCode=1;}
}
