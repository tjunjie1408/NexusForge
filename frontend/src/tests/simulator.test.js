/**
 * simulator.test.js — Unit tests for the core simulation engine
 * 
 * Tests verify mathematical correctness of:
 * - Resource income calculations
 * - Tech tree validation
 * - Full simulation with known build orders
 */

import { describe, it, expect } from 'vitest'
import { calcMineralIncome, calcGasIncome } from '../engine/economyCalc.js'
import { canBuild } from '../engine/techTree.js'
import { runSimulation } from '../engine/simulator.js'
import zergData from '../data/zerg.json'

// ============================================
// Economy Calculator Tests
// ============================================
describe('Economy Calculator', () => {
  it('should return 0 income with 0 workers', () => {
    expect(calcMineralIncome(0, 8)).toBe(0)
    expect(calcGasIncome(0, 1)).toBe(0)
  })

  it('should calculate mineral income at optimal saturation (16 workers)', () => {
    const income = calcMineralIncome(16, 8)
    // 16 workers * 1.008 = 16.128
    expect(income).toBeCloseTo(16.128, 2)
  })

  it('should calculate mineral income for 12 workers (starting)', () => {
    const income = calcMineralIncome(12, 8)
    // 12 workers * 1.008 = 12.096
    expect(income).toBeCloseTo(12.096, 2)
  })

  it('should apply diminishing returns above optimal (20 workers)', () => {
    const income = calcMineralIncome(20, 8)
    // 16 * 1.008 + 4 * 0.504 = 16.128 + 2.016 = 18.144
    expect(income).toBeCloseTo(18.144, 2)
  })

  it('should calculate gas income for 3 workers on 1 geyser', () => {
    const income = calcGasIncome(3, 1)
    // 3 * 0.94 = 2.82
    expect(income).toBeCloseTo(2.82, 2)
  })

  it('should cap gas workers at max per geyser', () => {
    const income3 = calcGasIncome(3, 1)
    const income6 = calcGasIncome(6, 1) // only 3 effective
    expect(income3).toEqual(income6)
  })

  it('should return 0 gas with no active geysers', () => {
    expect(calcGasIncome(3, 0)).toBe(0)
  })
})

// ============================================
// Tech Tree Validator Tests
// ============================================
describe('Tech Tree Validator', () => {
  it('should allow building a Drone with no tech requirements', () => {
    const state = {
      minerals: 50,
      gas: 0,
      supply: 12,
      maxSupply: 15,
      larva: 3,
      units: { drone: 12 },
      buildings: { hatchery: 1 },
    }
    const result = canBuild('drone', zergData.units.drone, state, zergData)
    expect(result.canBuild).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('should block Zergling without Spawning Pool', () => {
    const state = {
      minerals: 50,
      gas: 0,
      supply: 12,
      maxSupply: 15,
      larva: 3,
      units: { drone: 12 },
      buildings: { hatchery: 1 },
    }
    const result = canBuild('zergling', zergData.units.zergling, state, zergData)
    expect(result.canBuild).toBe(false)
    expect(result.errors.some(e => e.includes('Spawning Pool'))).toBe(true)
  })

  it('should allow Zergling with Spawning Pool', () => {
    const state = {
      minerals: 50,
      gas: 0,
      supply: 12,
      maxSupply: 15,
      larva: 3,
      units: { drone: 12 },
      buildings: { hatchery: 1, spawning_pool: 1 },
    }
    const result = canBuild('zergling', zergData.units.zergling, state, zergData)
    expect(result.canBuild).toBe(true)
  })

  it('should block building with insufficient minerals', () => {
    const state = {
      minerals: 10, // Not enough for Queen (150)
      gas: 0,
      supply: 12,
      maxSupply: 15,
      larva: 3,
      units: { drone: 12 },
      buildings: { hatchery: 1, spawning_pool: 1 },
    }
    const result = canBuild('queen', zergData.units.queen, state, zergData)
    expect(result.canBuild).toBe(false)
    expect(result.errors.some(e => e.includes('Insufficient Minerals'))).toBe(true)
  })

  it('should block production when supply blocked', () => {
    const state = {
      minerals: 500,
      gas: 0,
      supply: 15, // Supply is full
      maxSupply: 15,
      larva: 3,
      units: { drone: 12 },
      buildings: { hatchery: 1 },
    }
    const result = canBuild('drone', zergData.units.drone, state, zergData)
    expect(result.canBuild).toBe(false)
    expect(result.errors.some(e => e.includes('Supply blocked'))).toBe(true)
  })

  it('should block when no larva available', () => {
    const state = {
      minerals: 50,
      gas: 0,
      supply: 12,
      maxSupply: 15,
      larva: 0, // No larva
      units: { drone: 12 },
      buildings: { hatchery: 1 },
    }
    const result = canBuild('drone', zergData.units.drone, state, zergData)
    expect(result.canBuild).toBe(false)
    expect(result.errors.some(e => e.includes('No Larva'))).toBe(true)
  })

  it('should recognize lair as meeting hatchery requirement', () => {
    const state = {
      minerals: 200,
      gas: 0,
      supply: 12,
      maxSupply: 15,
      larva: 3,
      units: { drone: 12 },
      buildings: { lair: 1, spawning_pool: 1 },
    }
    // Spawning pool requires "hatchery", lair morphs from hatchery
    // But we're checking if spawning_pool can be built — it requires hatchery
    // lair counts as hatchery equivalent
    const result = canBuild('spawning_pool', zergData.buildings.spawning_pool, state, zergData)
    // Should pass because lair is a morphed version of hatchery
    expect(result.canBuild).toBe(true)
  })
})

// ============================================
// Full Simulation Tests
// ============================================
describe('Simulation Engine', () => {
  it('should produce correct initial state snapshot', () => {
    const result = runSimulation({
      gameData: zergData,
      events: [],
      duration: 0,
    })

    expect(result.snapshots).toHaveLength(1)
    const s = result.snapshots[0]
    expect(s.time).toBe(0)
    expect(s.minerals).toBe(50)
    expect(s.gas).toBe(0)
    expect(s.supply).toBe(12)
    expect(s.maxSupply).toBe(15)
  })

  it('should accumulate minerals over time with no events', () => {
    const result = runSimulation({
      gameData: zergData,
      events: [],
      duration: 60,
    })

    expect(result.snapshots).toHaveLength(61) // 0 to 60 inclusive
    const s60 = result.snapshots[60]
    
    // 12 workers * 1.008 * 60 seconds + 50 starting = ~775.76
    expect(s60.minerals).toBeGreaterThan(700)
    expect(s60.minerals).toBeLessThan(800)
    expect(s60.gas).toBe(0) // No geysers
  })

  it('should deduct minerals when building a Drone at t=0', () => {
    const result = runSimulation({
      gameData: zergData,
      events: [
        { id: 'e1', timestamp: 0, type: 'build_unit', entityId: 'drone', producedFrom: 'larva' },
      ],
      duration: 1,
    })

    // Starting minerals: 50, Drone costs 50 -> 0 at t=0
    const s0 = result.snapshots[0]
    expect(s0.minerals).toBe(0)
    expect(s0.supply).toBe(13) // 12 + 1 for the drone in training
    expect(s0.larva).toBe(2) // 3 - 1
    expect(Object.keys(result.validationErrors)).toHaveLength(0)
  })

  it('should complete Drone production after build time', () => {
    const result = runSimulation({
      gameData: zergData,
      events: [
        { id: 'e1', timestamp: 0, type: 'build_unit', entityId: 'drone', producedFrom: 'larva' },
      ],
      duration: 20,
    })

    // Drone build time is 12 seconds
    const s12 = result.snapshots[12]
    expect(s12.workersOnMinerals).toBe(13) // 12 + 1 completed drone
  })

  it('should flag error for Zergling without Spawning Pool', () => {
    const result = runSimulation({
      gameData: zergData,
      events: [
        { id: 'e1', timestamp: 10, type: 'build_unit', entityId: 'zergling', producedFrom: 'larva' },
      ],
      duration: 30,
    })

    expect(result.validationErrors['e1']).toBeDefined()
    expect(result.validationErrors['e1'].some(e => e.includes('Spawning Pool'))).toBe(true)
  })

  it('should handle Spawning Pool -> Zergling build sequence', () => {
    // Pool costs 200 minerals. At 12.096/s, by t=15 we have ~231 minerals.
    // Pool build time is 46s, completes at t=61. Schedule zergling at t=65.
    const result = runSimulation({
      gameData: zergData,
      events: [
        { id: 'e1', timestamp: 15, type: 'build_building', entityId: 'spawning_pool', producedFrom: 'drone' },
        { id: 'e2', timestamp: 65, type: 'build_unit', entityId: 'zergling', producedFrom: 'larva' },
      ],
      duration: 90,
    })

    // Spawning pool should succeed (has enough minerals at t=15)
    expect(result.validationErrors['e1']).toBeUndefined()

    // Zergling at t=65 should also succeed (pool completes at t=61)
    expect(result.validationErrors['e2']).toBeUndefined()
  })

  it('should block Zergling if Spawning Pool not yet complete', () => {
    // Pool at t=15 takes 46s (completes at t=61), zergling at t=45 -> pool not done yet
    const result = runSimulation({
      gameData: zergData,
      events: [
        { id: 'e1', timestamp: 15, type: 'build_building', entityId: 'spawning_pool', producedFrom: 'drone' },
        { id: 'e2', timestamp: 45, type: 'build_unit', entityId: 'zergling', producedFrom: 'larva' },
      ],
      duration: 70,
    })

    // Zergling should fail — pool not complete yet at t=45 (finishes at t=61)
    expect(result.validationErrors['e2']).toBeDefined()
  })

  it('should increase max supply when Overlord completes', () => {
    // Overlord costs 100 minerals. At 12.096/s, by t=5 we have ~110 minerals.
    // Overlord build time: 18s, completes at t=23. Provides 8 supply.
    const result = runSimulation({
      gameData: zergData,
      events: [
        { id: 'e1', timestamp: 5, type: 'build_unit', entityId: 'overlord', producedFrom: 'larva' },
      ],
      duration: 30,
    })

    // Starting maxSupply: 15, should stay 15 before completion
    const s5 = result.snapshots[5]
    expect(s5.maxSupply).toBe(15)

    // Overlord completes at t=23 (5 + 18). MaxSupply should be 23.
    const s23 = result.snapshots[23]
    expect(s23.maxSupply).toBe(23)
  })
})
