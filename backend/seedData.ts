import { documentProcessor } from './documentProcessor';
import { ragService } from './ragService';
import { auditLogger } from './auditLogger';
import { deliverablesService } from './deliverablesService';

export const SAMPLE_INSPECTION_REPORT_TEXT = `================================================================================
MRPL - MANGALORE REFINERY AND PETROCHEMICALS LIMITED
CONFIDENTIAL - INTERNAL INDUSTRIAL INSPECTION RECORD
DOCUMENT ID: MRPL-INSP-2025-CDU2-094
UNIT: CRUDE DISTILLATION UNIT - II (CDU-II)
ASSET: ATMOSPHERIC FRACTIONATION COLUMN C-101
INSPECTION DATE: 2025-08-14 | TURNAROUND CYCLE: M-2025-Q3
LEAD INSPECTION ENGINEER: ER. SANJAY K. VARMA (EMP # MRPL-7741)
METALLURGICAL TESTING CODE: ASME SEC VIII DIV 1 / API 510 REVISION 10
================================================================================

--- PAGE 1 ---
1.0 EXECUTIVE SUMMARY & ASSET OVERVIEW
Asset: Atmospheric Distillation Column C-101 (Diameter: 4.8m, Height: 44.5m, Design Pressure: 3.5 kg/cm2g).
Operational Service: Desalted Arabian Light / Heavy Blend Crude Fractionation.
Operating Temperature Profile: Top 112°C, Flash Zone 368°C, Bottom 345°C.

During the scheduled August 2025 turnaround, an internal visual, non-destructive ultrasonic, and dimensional inspection was completed on Column C-101 trays, downcomers, feed nozzle flash zone, and bottom shell. 

Summary Findings:
- Total internal trays inspected: 42 valve-type distillation trays.
- Primary anomaly: Heavy hydrocarbon sludge and coke scaling observed on Trays 14 through 18 in the diesel draw-off section.
- Pressure Drop Impact: Pre-turnaround differential pressure (dP) was 0.42 kg/cm2 against baseline normal limit of 0.25 kg/cm2.
- Shell Wall Integrity: Ultrasonic thickness scans across 120 baseline nodal points confirmed minimum wall thickness is within allowable safety margins.

--- PAGE 2 ---
2.0 DETAILED TRAY CONDITION & HYDRAULIC AUDIT (TRAYS 1 TO 22)
Trays 1 - 10 (Light Naphtha / Kerosene Rectification Zone):
- Mechanical condition: Satisfactory.
- Floating valves (Type 316L SS): 99.2% free movement. No missing valve discs or eroded orifices.
- Weep hole clearance: 100% open, minor salt staining cleaned with low-pressure demineralized water.

Trays 11 - 13 (Heavy Kerosene / Light Gas Oil Section):
- Moderate surface varnish staining on active tray deck area.
- Downcomer clearance: Within design tolerance (32 mm +/- 2 mm).

Trays 14 - 18 (Diesel Fractionation & Heavy Gas Oil Cut):
- Anomaly Report AR-CDU2-044: Heavy hard coke deposition adhering to valve cages and tray active bubbling area.
- Fouling Severity: 35% of valve orifices restricted by localized coke bridging.
- Sticking Valves: 28 valves across Tray 14 and 16 found mechanically seized in closed or half-open position.
- Structural Beam Deflection: Maximum mid-span tray support deflection measured at 3.2 mm (well within allowable limit of 6.0 mm).
- Action Directive: Execute high-pressure water jetting (1000 bar) and solvent soak with aromatic wash solvent. Replace 32 seized 316L valve assemblies.

--- PAGE 3 ---
3.0 ULTRASONIC THICKNESS (UT) GAUGING & CORROSION RATE ANALYSIS
UT scanning performed using Olympus 38DL-Plus ultrasonic precision thickness gauge with dual-element transducer (5 MHz).

Inspection Locations & Measured Thickness Readings:
1. Flash Zone Shell (Location FZ-01, Elevation 14.2m):
   - Nominal Original Thickness: 24.0 mm
   - Previous Turnaround Reading (2022): 22.8 mm
   - Current Measured Thickness (2025): 22.3 mm
   - Net Thinning: 0.5 mm over 36 months (Annualized Corrosion Rate: 0.167 mm/year).
   - Design Minimum Required Thickness (T-min): 18.2 mm.
   - Remaining Safe Service Life: Estimated 24.5 years at current crude sulfur loading (1.65 wt% H2S).

2. Diesel Draw-off Shell (Location DZ-04, Elevation 22.1m):
   - Nominal Original Thickness: 18.0 mm
   - Current Measured Thickness (2025): 16.9 mm
   - T-min: 13.4 mm. Status: SAFE & ACCEPTABLE.

3. Top Vapor Line Nozzle (N1 - 24" NB):
   - Measured Thickness: 11.2 mm vs Nominal 12.7 mm. No localized pitting detected.

--- PAGE 4 ---
4.0 NON-DESTRUCTIVE TESTING (NDT) & WELD INTEGRITY
Magnetic Particle Inspection (MPI) & Dye Penetrant Examination (DPE):
- 100% of nozzle-to-shell circumferential welds (N1, N2, N4, N8) underwent wet fluorescent magnetic particle testing.
- Result: Zero linear crack indications, zero reheat cracking, and zero stress-corrosion cracking (SCC) detected.
- Bottom sump weld seams: 100% DPE completed. Surface is free of hot-tear indications.

Internal Lining Status:
- Sacrificial Thermal Spray Aluminum (TSA) coating on flash zone internal cladding remains intact across 94% of audited shell area. Minor localized spalling (approx. 0.3 m2) re-coated with high-temperature epoxy coating compound (Belzona 1391T).

--- PAGE 5 ---
5.0 CORRECTIVE MAINTENANCE DIRECTIVES & COMMISSIONING SIGN-OFF
1. Work Order WO-MRPL-90214: Hydro-jetting and de-coking of Trays 14 to 18 completed and re-inspected on 2025-08-16. All valve cages free.
2. Work Order WO-MRPL-90219: Gasket replacement across all 18 manway covers (M1 through M18) using new spiral-wound SS 316L gaskets with graphite filler.
3. Torque Specification: Manway bolts tensioned to 450 Nm per MRPL Engineering Standard MRPL-STD-M-102.
4. Next Statutory Overhaul Date: Scheduled for Q3 2028 Turnaround.
STATUS: APPROVED FOR RE-COMMISSIONING AND HYDRO-TEST.
`;

export const SAMPLE_PUMP_DIAGNOSTIC_TEXT = `================================================================================
MRPL - MANGALORE REFINERY AND PETROCHEMICALS LIMITED
ROTATING EQUIPMENT VIBRATION & CONDITION MONITORING REPORT
DOCUMENT ID: MRPL-VIB-2025-HCU-P201A
EQUIPMENT TAG: P-201A (HYDROCRACKER CHARGE PUMP 'A')
MOTOR RATING: 1450 kW, 2980 RPM, 6.6 kV 3-PHASE INDUCTION MOTOR
MONITORING SYSTEM: BENTLEY NEVADA 3500 RACK & SKF MICROMAG ANALYZER
================================================================================

--- PAGE 1 ---
1.0 DIAGNOSTIC ALARM & VIBRATION SUMMARY
During routine continuous condition monitoring on 2025-07-28, Pump P-201A Drive End (DE) bearing horizontal vibration exhibited a progressive step-change from 2.8 mm/s RMS to 6.8 mm/s RMS.
Statutory Limit (ISO 10816-3 Class IV Group 1):
- Normal Operational Envelope: < 2.8 mm/s RMS
- Alert Alarm Threshold: 4.5 mm/s RMS
- Trip Emergency Threshold: 7.1 mm/s RMS

Status: Operational Alert logged. Standby Pump P-201B placed on active duty; P-201A isolated for diagnostic teardown.

--- PAGE 2 ---
2.0 SPECTRAL & ENVELOPE ACCELERATION ANALYSIS
1. Frequency Domain FFT Spectrum:
   - Dominant Peak: 1X Running Frequency (49.6 Hz) at 4.2 mm/s RMS.
   - Significant 2X component (99.2 Hz) at 2.1 mm/s RMS with phase angle difference of 172 degrees across the flexible grid coupling.
   - Diagnosis: Angular and parallel shaft misalignment between motor drive shaft and multistage pump rotor.

2. High Frequency Demodulation (Bearing Enveloping - PeakVue):
   - Distinct outer race defect frequency (BPFO) harmonics detected at 148.8 Hz.
   - Indicates early-stage surface spalling on the outer ring raceway of the SKF 7318 BECBM angular contact ball bearing.
   - Lubrication condition: Oil sample analysis (ISO VG 68 synthetic turbine oil) revealed moderate particulate contamination (ISO 4406 code 21/18/15).

3. Corrective Engineering Action:
   - Replace drive end (DE) and non-drive end (NDE) bearing sets.
   - Laser realignment of motor-pump coupling to achieve < 0.05 mm angularity and < 0.03 mm offset.
   - Flush lube oil reservoir and recharge with fresh Mobil DTE 746 ISO VG 68 oil.
`;

export async function seedSampleIndustrialDocuments(): Promise<void> {
  const existingChunks = ragService.getAllChunks();
  if (existingChunks.length > 0) {
    return; // Already seeded
  }

  try {
    // 1. Ingest Inspection Report
    const doc1Buffer = Buffer.from(SAMPLE_INSPECTION_REPORT_TEXT, 'utf-8');
    const doc1Res = await documentProcessor.process(
      'DOC-MRPL-001',
      'sample_inspection_report.pdf',
      doc1Buffer
    );
    await ragService.ingestDocument(doc1Res.document.document_id, doc1Res.chunks);

    // 2. Ingest Pump Vibration Diagnostic Log
    const doc2Buffer = Buffer.from(SAMPLE_PUMP_DIAGNOSTIC_TEXT, 'utf-8');
    const doc2Res = await documentProcessor.process(
      'DOC-MRPL-002',
      'HCU_P201A_Vibration_Diagnostic.txt',
      doc2Buffer
    );
    await ragService.ingestDocument(doc2Res.document.document_id, doc2Res.chunks);

    // 3. Create a starter Deliverable (Pending Approval) to demonstrate human-in-the-loop workflow
    deliverablesService.createDeliverable({
      title: 'CDU-II Column C-101 Turnaround Integrity & Action Report',
      type: 'INSPECTION_SUMMARY',
      source_documents: ['DOC-MRPL-001'],
      evidence_ids: ['EV-DOC--1-001', 'EV-DOC--2-002', 'EV-DOC--3-003'],
      content: `MRPL INDUSTRIAL ASSET INTEGRITY ASSESSMENT
ASSET: Column C-101 (Atmospheric Distillation Column, CDU-II)
CYCLE: August 2025 Turnaround Audit

1. EXECUTIVE FINDING:
Internal inspection verified that distillation column C-101 shell wall thickness (minimum 22.3 mm measured vs 18.2 mm T-min) possesses safe remaining operational lifespan of 24.5 years. Heavy coke fouling on Trays 14-18 requires immediate high-pressure jetting (1000 bar) and replacement of 32 seized valve assemblies prior to plant startup.

2. COMPLIANCE & SAFETY STATUS:
NDT magnetic particle examinations on all nozzle-to-shell circumferential welds yielded zero defect indications. Sacrificial thermal spray aluminum coating is 94% intact with localized patching completed.

RECOMMENDATION:
Authorize unit recommissioning contingent on hydro-jetting quality verification and manway bolt re-torquing to 450 Nm per standard MRPL-STD-M-102.`,
    });

    auditLogger.logEvent({
      action: 'SECURITY_EVENT',
      status: 'SUCCESS',
      details: {
        message: 'MRPL Sovereign On-Premise Synthetic Knowledge Repository initialized successfully.',
        documents_seeded: 2,
        mode: 'ZERO_EGRESS_LOCAL',
      },
    });

    console.log('[SEED_DATA] Successfully seeded synthetic MRPL industrial documents into local storage.');
  } catch (err) {
    console.error('[SEED_DATA] Error seeding sample data:', err);
  }
}
