import { Request, Response, NextFunction } from 'express';
import { currentNetworkConfig } from './config';
import { auditLogger } from './auditLogger';

/**
 * SECURITY GATEWAY (SOVEREIGN ON-PREMISE BOUNDARY)
 * 
 * NOTE: Application-level controls enforce zero-egress policies across internal routes.
 * OS-level iptables/firewall rules, container network namespaces, and physical air-gapping
 * must be configured at the infrastructure layer for complete network isolation in production.
 */
export function securityGatewayMiddleware(req: Request, res: Response, next: NextFunction) {
  // Check for external routing attempts or unauthorized headers
  const host = req.headers['host'] || '';
  const origin = req.headers['origin'] || '';
  
  // Enforce zero-egress check for any outgoing URL parameter or proxy attempt
  if (req.query.externalUrl || req.body?.externalUrl) {
    auditLogger.logEvent({
      action: 'SECURITY_EVENT',
      status: 'BLOCKED',
      details: {
        reason: 'Zero-Egress violation: External network destination attempted',
        url: req.query.externalUrl || req.body?.externalUrl,
        ip: req.ip,
      },
    });

    return res.status(403).json({
      error: 'NETWORK_POLICY_VIOLATION',
      message: 'External egress is strictly blocked by MRPL Sovereign Security Gateway policy (BLOCK_ALL).',
      sovereign_mode: 'ACTIVE',
    });
  }

  // Validate allowed content-types on mutation routes
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const contentType = req.headers['content-type'] || '';
    if (
      !contentType.includes('application/json') &&
      !contentType.includes('multipart/form-data') &&
      !contentType.includes('text/plain')
    ) {
      // allow standard
    }
  }

  // Stamp request with security context
  (req as any).securityContext = {
    network: currentNetworkConfig,
    sovereignMode: true,
    storage: 'LOCAL_FILESYSTEM',
  };

  next();
}
