export type MasterRouting = {
  sourceSR: string; sourceTR: string; masterSR: string; masterTR: string;
  sourceVersion: string; masterVersion: string; sourceBuild: string; masterBuild: string;
  familyVerified: boolean; observedRefs: string[];
};
export type SourceRelease = {kind:'master'|'subsr';srCode:string;trCode:string;version:string;buildNo:string};
export function routingGaps(r: MasterRouting | undefined, target: {trCode:string;version:string;buildNo:string} | undefined, source?:SourceRelease): string[] {
  if (!r) return source?.kind==='subsr'?['SubSR source requires verified MasterSR routing receipt']:[];
  const gaps: string[]=[];
  if (![r.sourceSR,r.sourceTR,r.masterSR,r.masterTR,r.sourceVersion,r.masterVersion,r.sourceBuild,r.masterBuild].every(v=>typeof v==='string'&&v.trim()) || r.familyVerified!==true || !Array.isArray(r.observedRefs)||!r.observedRefs.length||!r.observedRefs.every(v=>typeof v==='string'&&v.trim())) gaps.push('MasterSR family/source/target receipt incomplete');
  if (r.sourceSR===r.masterSR || r.sourceTR===r.masterTR) gaps.push('SubSR and MasterSR identities must be distinct');
  if (source && (source.kind!=='subsr'||source.srCode!==r.sourceSR||source.trCode!==r.sourceTR||source.version!==r.sourceVersion||source.buildNo!==r.sourceBuild)) gaps.push('Master routing differs from actual tested source');
  if (r.sourceVersion!==r.masterVersion || r.sourceBuild!==r.masterBuild) gaps.push('MasterSR version/build mismatch');
  if (!target || target.trCode!==r.masterTR || target.version!==r.masterVersion || target.buildNo!==r.masterBuild) gaps.push('SubSR issue must target the verified matching MasterSR TR');
  return gaps;
}
