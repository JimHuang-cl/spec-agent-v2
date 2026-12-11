import fs from 'node:fs';
import path from 'node:path';

export interface ControllerStopPolicy {
  schema_version: 'spec_agent_recording_stop_policy/v1';
  run_id: string;
  recording_dir: string;
  permit_path: string;
}

export function readStopPolicy(file: string, recordingDir: string): ControllerStopPolicy {
  const value = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  return validateStopPolicy(value, recordingDir);
}

export function validateStopPolicy(value: ControllerStopPolicy, recordingDir: string): ControllerStopPolicy {
  if (value.schema_version !== 'spec_agent_recording_stop_policy/v1' ||
      typeof value.run_id !== 'string' || !value.run_id.trim() ||
      typeof value.recording_dir !== 'string' || !path.isAbsolute(value.recording_dir) ||
      path.resolve(value.recording_dir) !== path.resolve(recordingDir) ||
      typeof value.permit_path !== 'string' || !path.isAbsolute(value.permit_path)) {
    throw new Error('Invalid or differently bound controller stop policy');
  }
  const relative = path.relative(path.resolve(recordingDir), path.resolve(value.permit_path));
  if (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative)) {
    throw new Error('Controller stop permit must be outside the recording directory');
  }
  return value as ControllerStopPolicy;
}

// This prevents accidental premature normal STOPs, not a security boundary.
// Signals and recorder safety faults must remain able to stop owned capture.
export function controllerStopAllowed(policy: ControllerStopPolicy, startedAt: string): {allowed: boolean; reason: string} {
  try {
    const permit = JSON.parse(fs.readFileSync(policy.permit_path, 'utf8').replace(/^\uFEFF/, ''));
    if (permit.schema_version !== 'spec_agent_recording_stop_permit/v1' ||
        permit.authorized_by !== 'controller' || permit.run_id !== policy.run_id ||
        typeof permit.recording_dir !== 'string' || !path.isAbsolute(permit.recording_dir) || path.resolve(permit.recording_dir) !== path.resolve(policy.recording_dir) ||
        permit.started_at !== startedAt ||
        !['journey_complete', 'terminal_blocker', 'user_stop', 'safety_stop'].includes(permit.reason) ||
        typeof permit.decision_ref !== 'string' || !permit.decision_ref.trim() ||
        typeof permit.authorized_at !== 'string' || !Number.isFinite(Date.parse(permit.authorized_at)) ||
        !Number.isFinite(Date.parse(startedAt)) || Date.parse(permit.authorized_at) < Date.parse(startedAt)) {
      return {allowed: false, reason: 'missing_or_mismatched_controller_decision'};
    }
    return {allowed: true, reason: permit.reason};
  } catch {
    return {allowed: false, reason: 'controller_permit_unavailable_or_invalid'};
  }
}
