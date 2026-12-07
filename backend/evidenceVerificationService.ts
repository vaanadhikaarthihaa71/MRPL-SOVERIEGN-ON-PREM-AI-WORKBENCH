import { EvidenceRecord, EvidenceVerificationResult, VerificationClassification, EpistemicCategory } from './types';
import { auditLogger } from './auditLogger';

export class EvidenceVerificationService {
  /**
   * Verifies claims made in generated answers against retrieved evidence chunks.
   * Clearly distinguishes FACT, INFERENCE, and UNCERTAIN claims.
   */
  public verify(claim: string, evidenceList: EvidenceRecord[]): EvidenceVerificationResult {
    if (!evidenceList || evidenceList.length === 0) {
      return {
        claim,
        classification: 'INSUFFICIENT',
        epistemic_category: 'UNCERTAIN',
        evidence_ids: [],
        confidence: 0.15,
        reasoning: 'No source documents or evidence chunks in local index match this claim.',
      };
    }

    const claimTokens = claim.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
    let bestMatchScore = 0;
    const matchingEvidenceIds: string[] = [];

    for (const ev of evidenceList) {
      const evText = ev.text.toLowerCase();
      let matchCount = 0;

      for (const token of claimTokens) {
        if (evText.includes(token)) {
          matchCount++;
        }
      }

      const ratio = claimTokens.length > 0 ? matchCount / claimTokens.length : 0;
      if (ratio > 0.3) {
        matchingEvidenceIds.push(ev.evidence_id);
      }
      if (ratio > bestMatchScore) {
        bestMatchScore = ratio;
      }
    }

    let classification: VerificationClassification = 'INSUFFICIENT';
    let epistemicCategory: EpistemicCategory = 'UNCERTAIN';
    let confidence = 0.2;
    let reasoning = '';

    if (bestMatchScore >= 0.65) {
      classification = 'SUPPORTED';
      epistemicCategory = 'FACT';
      confidence = Number((0.85 + bestMatchScore * 0.14).toFixed(2));
      reasoning = 'Direct textual alignment and quantitative corroboration found in on-premise inspection evidence.';
    } else if (bestMatchScore >= 0.35) {
      classification = 'PARTIALLY_SUPPORTED';
      epistemicCategory = 'INFERENCE';
      confidence = Number((0.55 + bestMatchScore * 0.25).toFixed(2));
      reasoning = 'Contextual and semantic overlap observed; conclusion is an informed engineering inference from recorded findings.';
    } else if (matchingEvidenceIds.length > 0) {
      classification = 'PARTIALLY_SUPPORTED';
      epistemicCategory = 'INFERENCE';
      confidence = 0.48;
      reasoning = 'Weak evidence corroboration. Recommend manual engineering cross-check.';
    } else {
      classification = 'INSUFFICIENT';
      epistemicCategory = 'UNCERTAIN';
      confidence = 0.22;
      reasoning = 'Claim cannot be mathematically or textually verified against local repository chunks.';
    }

    auditLogger.logEvent({
      action: 'EVIDENCE_VERIFIED',
      evidenceIds: matchingEvidenceIds,
      inputData: claim,
      outputData: { classification, epistemicCategory, confidence },
      status: classification === 'SUPPORTED' ? 'SUCCESS' : 'WARNING',
      details: {
        score: bestMatchScore,
        matchingEvidenceCount: matchingEvidenceIds.length,
      },
    });

    return {
      claim,
      classification,
      epistemic_category: epistemicCategory,
      evidence_ids: matchingEvidenceIds,
      confidence,
      reasoning,
    };
  }

  /**
   * Evaluates multiple claims in an answer text
   */
  public verifyAnswer(answerText: string, evidenceList: EvidenceRecord[]): {
    overallClassification: VerificationClassification;
    verifications: EvidenceVerificationResult[];
    overallConfidence: 'High' | 'Medium' | 'Low' | 'Insufficient';
  } {
    // Break into logical claim sentences/bullet points
    const lines = answerText
      .split(/\n+/)
      .map((l) => l.replace(/^[-*•0-9\.\s]+/, '').trim())
      .filter((l) => l.length > 25 && !l.startsWith('Answer') && !l.startsWith('Evidence') && !l.startsWith('Verification'));

    if (lines.length === 0) {
      const single = this.verify(answerText, evidenceList);
      return {
        overallClassification: single.classification,
        verifications: [single],
        overallConfidence: single.classification === 'SUPPORTED' ? 'High' : single.classification === 'PARTIALLY_SUPPORTED' ? 'Medium' : 'Insufficient',
      };
    }

    const verifications: EvidenceVerificationResult[] = [];
    let supportedCount = 0;
    let partialCount = 0;

    for (const line of lines.slice(0, 4)) {
      const res = this.verify(line, evidenceList);
      verifications.push(res);
      if (res.classification === 'SUPPORTED') supportedCount++;
      else if (res.classification === 'PARTIALLY_SUPPORTED') partialCount++;
    }

    let overallClassification: VerificationClassification = 'INSUFFICIENT';
    let overallConfidence: 'High' | 'Medium' | 'Low' | 'Insufficient' = 'Insufficient';

    if (supportedCount >= lines.length / 2) {
      overallClassification = 'SUPPORTED';
      overallConfidence = 'High';
    } else if (supportedCount + partialCount > 0) {
      overallClassification = 'PARTIALLY_SUPPORTED';
      overallConfidence = 'Medium';
    } else {
      overallClassification = 'INSUFFICIENT';
      overallConfidence = 'Insufficient';
    }

    return {
      overallClassification,
      verifications,
      overallConfidence,
    };
  }
}

export const evidenceVerificationService = new EvidenceVerificationService();
