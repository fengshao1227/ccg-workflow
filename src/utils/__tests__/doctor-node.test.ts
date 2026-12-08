import { describe, expect, it } from 'vitest'
import { engines } from '../../../package.json'
import { nodeVersionCheck, satisfiesNodeRange } from '../doctor-checks'

const range = '^22.22.2 || ^24.15.0 || >=26'

describe('satisfiesNodeRange', () => {
  it.each([
    ['v22.22.2', true],
    ['v22.30.0', true],
    ['v22.20.0', false],
    ['v23.11.0', false],
    ['v24.15.0', true],
    ['v24.14.9', false],
    ['v26.0.0', true],
    ['v27.3.1', true],
    ['v20.18.0', false],
    ['not-a-version', false],
  ])('%s → %s', (version, expected) => {
    expect(satisfiesNodeRange(version, range)).toBe(expected)
  })
})

describe('nodeVersionCheck', () => {
  it('follows package.json engines by default', () => {
    expect(engines.node).toBe(range)
    expect(nodeVersionCheck('v24.18.1').status).toBe('pass')
  })

  it('passes inside the range, warns on a supported major outside it, fails below it', () => {
    expect(nodeVersionCheck('v22.22.2', range)).toMatchObject({ id: 'runtime.node', status: 'pass', remediation: null })
    expect(nodeVersionCheck('v22.20.0', range).status).toBe('warn')
    expect(nodeVersionCheck('v23.1.0', range).status).toBe('warn')
    expect(nodeVersionCheck('v20.18.0', range)).toMatchObject({ status: 'fail', remediation: `Install Node.js ${range}.` })
    expect(nodeVersionCheck('garbage', range).status).toBe('fail')
  })
})
