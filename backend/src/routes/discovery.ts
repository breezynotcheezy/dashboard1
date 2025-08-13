import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { DiscoveryService } from '../services/discoveryService';
import { logger } from '../utils/logger';

const router = Router();
const discoveryService = new DiscoveryService();

/**
 * @swagger
 * /api/discovery/scan:
 *   post:
 *     summary: Start a comprehensive crypto discovery scan
 *     tags: [Discovery]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               targets:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [tls, repository, keystore, cicd]
 *                     value:
 *                       type: string
 *     responses:
 *       200:
 *         description: Scan started successfully
 *       400:
 *         description: Invalid request
 *       500:
 *         description: Server error
 */
router.post('/scan', [
  body('targets').isArray().withMessage('Targets must be an array'),
  body('targets.*.type').isIn(['tls', 'repository', 'keystore', 'cicd']).withMessage('Invalid target type'),
  body('targets.*.value').isString().notEmpty().withMessage('Target value is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { targets } = req.body;
    const organizationId = req.user.organizationId;

    const scanJob = await discoveryService.startScan(targets, organizationId);
    
    logger.info(`Discovery scan started for organization ${organizationId}`, { scanJobId: scanJob.id });
    
    res.status(200).json({
      success: true,
      message: 'Discovery scan initiated successfully',
      data: {
        scanJobId: scanJob.id,
        status: scanJob.status,
        estimatedDuration: '5-10 minutes'
      }
    });
  } catch (error) {
    logger.error('Error starting discovery scan:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start discovery scan',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/discovery/assets:
 *   get:
 *     summary: Get discovered crypto assets
 *     tags: [Discovery]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *         description: Filter by asset type
 *       - in: query
 *         name: pqc_ready
 *         schema:
 *           type: string
 *         description: Filter by PQC readiness status
 *       - in: query
 *         name: criticality
 *         schema:
 *           type: string
 *         description: Filter by criticality level
 *     responses:
 *       200:
 *         description: List of crypto assets
 *       500:
 *         description: Server error
 */
router.get('/assets', async (req, res) => {
  try {
    const { type, pqc_ready, criticality } = req.query;
    const organizationId = req.user.organizationId;

    const filters = {
      type: type as string,
      pqcReady: pqc_ready as string,
      criticality: criticality as string
    };

    const assets = await discoveryService.getAssets(organizationId, filters);
    
    res.status(200).json({
      success: true,
      data: {
        assets,
        total: assets.length,
        filters
      }
    });
  } catch (error) {
    logger.error('Error fetching crypto assets:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crypto assets',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/discovery/assets/{id}:
 *   get:
 *     summary: Get specific crypto asset details
 *     tags: [Discovery]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Asset ID
 *     responses:
 *       200:
 *         description: Asset details
 *       404:
 *         description: Asset not found
 *       500:
 *         description: Server error
 */
router.get('/assets/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const organizationId = req.user.organizationId;

    const asset = await discoveryService.getAssetById(id, organizationId);
    
    if (!asset) {
      return res.status(404).json({
        success: false,
        message: 'Asset not found'
      });
    }

    res.status(200).json({
      success: true,
      data: asset
    });
  } catch (error) {
    logger.error('Error fetching asset details:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch asset details',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/discovery/sbom:
 *   post:
 *     summary: Generate Crypto-SBOM for assets
 *     tags: [Discovery]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               assetIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of asset IDs to include in SBOM
 *               format:
 *                 type: string
 *                 enum: [json, xml, spdx]
 *                 default: json
 *     responses:
 *       200:
 *         description: SBOM generated successfully
 *       400:
 *         description: Invalid request
 *       500:
 *         description: Server error
 */
router.post('/sbom', [
  body('assetIds').isArray().withMessage('Asset IDs must be an array'),
  body('format').optional().isIn(['json', 'xml', 'spdx']).withMessage('Invalid format'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { assetIds, format = 'json' } = req.body;
    const organizationId = req.user.organizationId;

    const sbom = await discoveryService.generateSBOM(assetIds, format, organizationId);
    
    logger.info(`SBOM generated for organization ${organizationId}`, { 
      assetCount: assetIds.length, 
      format 
    });

    res.status(200).json({
      success: true,
      message: 'SBOM generated successfully',
      data: {
        sbomId: sbom.id,
        format: sbom.format,
        assetCount: sbom.assetCount,
        downloadUrl: `/api/discovery/sbom/${sbom.id}/download`
      }
    });
  } catch (error) {
    logger.error('Error generating SBOM:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate SBOM',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/discovery/coverage:
 *   get:
 *     summary: Get discovery coverage metrics
 *     tags: [Discovery]
 *     responses:
 *       200:
 *         description: Coverage metrics
 *       500:
 *         description: Server error
 */
router.get('/coverage', async (req, res) => {
  try {
    const organizationId = req.user.organizationId;

    const coverage = await discoveryService.getCoverageMetrics(organizationId);
    
    res.status(200).json({
      success: true,
      data: coverage
    });
  } catch (error) {
    logger.error('Error fetching coverage metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch coverage metrics',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/discovery/scan/{jobId}/status:
 *   get:
 *     summary: Get scan job status
 *     tags: [Discovery]
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *         description: Scan job ID
 *     responses:
 *       200:
 *         description: Scan job status
 *       404:
 *         description: Job not found
 *       500:
 *         description: Server error
 */
router.get('/scan/:jobId/status', async (req, res) => {
  try {
    const { jobId } = req.params;
    const organizationId = req.user.organizationId;

    const jobStatus = await discoveryService.getScanStatus(jobId, organizationId);
    
    if (!jobStatus) {
      return res.status(404).json({
        success: false,
        message: 'Scan job not found'
      });
    }

    res.status(200).json({
      success: true,
      data: jobStatus
    });
  } catch (error) {
    logger.error('Error fetching scan status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch scan status',
      error: error.message
    });
  }
});

export default router;

