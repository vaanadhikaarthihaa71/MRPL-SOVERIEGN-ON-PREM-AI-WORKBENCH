import path from 'path';
import fs from 'fs';
import { NetworkConfig, ModelProvider } from './types';

// Working directories for local filesystem persistence
export const ROOT_DIR = process.cwd();
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const DOCUMENTS_DIR = path.join(DATA_DIR, 'documents');
export const CHUNKS_DIR = path.join(DATA_DIR, 'chunks');
export const EVIDENCE_DIR = path.join(DATA_DIR, 'evidence');
export const DELIVERABLES_DIR = path.join(DATA_DIR, 'deliverables');
export const LOGS_DIR = path.join(ROOT_DIR, 'logs');
export const CONFIG_DIR = path.join(ROOT_DIR, 'config');
export const AUDIT_LOG_FILE = path.join(LOGS_DIR, 'audit_trail.jsonl');

// Ensure all local persistence directories exist
export function initLocalDirectories() {
  const dirs = [
    DATA_DIR,
    DOCUMENTS_DIR,
    CHUNKS_DIR,
    EVIDENCE_DIR,
    DELIVERABLES_DIR,
    LOGS_DIR,
    CONFIG_DIR,
  ];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

// Sovereign Network & Zero-Egress Configuration
export const DEFAULT_NETWORK_CONFIG: NetworkConfig = {
  allowExternal: false,
  allowDNS: false,
  egress: 'BLOCK_ALL',
  localSubnet: '127.0.0.1/32',
};

// Local Model configuration
export interface LocalModelConfig {
  provider: ModelProvider;
  endpoint: string;
  model_name: string;
  temperature: number;
  max_tokens: number;
  is_demo: boolean;
}

export const DEFAULT_MODEL_CONFIG: LocalModelConfig = {
  provider: 'ollama',
  endpoint: process.env.MODEL_ENDPOINT || 'http://127.0.0.1:11434',
  model_name: process.env.MODEL_NAME || 'mrpl-llama3-industrial-q4',
  temperature: 0.1,
  max_tokens: 2048,
  is_demo: true, // Defaults to true if Ollama is not reachable
};

// Current dynamic configuration in memory (can be updated via API)
export let currentModelConfig: LocalModelConfig = { ...DEFAULT_MODEL_CONFIG };
export let currentNetworkConfig: NetworkConfig = { ...DEFAULT_NETWORK_CONFIG };

export function updateModelConfig(newConfig: Partial<LocalModelConfig>) {
  currentModelConfig = { ...currentModelConfig, ...newConfig };
  return currentModelConfig;
}

export function updateNetworkConfig(newConfig: Partial<NetworkConfig>) {
  currentNetworkConfig = { ...currentNetworkConfig, ...newConfig };
  return currentNetworkConfig;
}
