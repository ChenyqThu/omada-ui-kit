import React from 'react';
import { SInlineFormRow, SInlineRuleEditorLayout } from '../blocks/SInlineRuleEditorLayout';
import {
  SAclRuleBuilder,
  type SAclEndpointTypeOption,
  type SAclObjectOption,
  type SAclPolicy,
} from '../components/SAclRuleBuilder';
import { SInput } from '../components/SInput';
import { SRadioGroup } from '../components/SRadio';
import { STag } from '../components/STag';
import {
  SceneShellWrapper,
  getReelFocusProps,
  type OmadaSceneBaseProps,
} from './sceneTypes';

export type ZoneAclPolicyStep =
  | 'draft'
  | 'source-selected'
  | 'policy-deny'
  | 'bound';

export interface ZoneAclPolicySceneProps extends OmadaSceneBaseProps {
  /** Storyboard step controlling selected endpoints, policy arrow, and binding badge. */
  activeStep?: ZoneAclPolicyStep;
  /** Controlled traffic policy (`'permit'` | `'deny'`). */
  policy?: 'permit' | 'deny';
  /** Controlled rule description / name. */
  ruleName?: string;
}

const ENDPOINT_TYPES: SAclEndpointTypeOption[] = [
  { value: 'network', label: 'Network / VLAN' },
  { value: 'ip-group', label: 'IP Group', creatable: true },
];

const NETWORK_OBJECTS: SAclObjectOption[] = [
  { value: 'vlan-10-finance', label: 'Core Finance (VLAN 10 · 10.10.10.0/24)' },
  { value: 'vlan-20-corp', label: 'Corporate Wi-Fi 7 (VLAN 20 · 10.10.20.0/24)' },
  { value: 'vlan-30-iot', label: 'IoT & Guest Zone (VLAN 30 · 10.10.30.0/24)' },
  { value: 'vlan-40-vigi', label: 'Surveillance VIGI (VLAN 40 · 10.40.0.0/24)' },
];

const IP_GROUP_OBJECTS: SAclObjectOption[] = [
  { value: 'grp-nvr', label: 'VIGI NVR Cluster (10.40.0.10/31)' },
  { value: 'grp-erp', label: 'ERP Database Servers (10.10.10.50/30)' },
];

/**
 * Deterministic Omada Controller v6.4 Zone-Based ACL Policy Builder scene (`SAclRuleBuilder` + `SInlineRuleEditorLayout`).
 */
export const ZoneAclPolicyScene: React.FC<ZoneAclPolicySceneProps> = ({
  agentId,
  activeStep = 'policy-deny',
  policy,
  ruleName = 'Isolate-IoT-Surveillance-From-Finance',
  focusRegion,
  withShell = true,
  siteName = 'Headquarters Campus — SF',
  className,
  style,
}) => {
  const effectivePolicy: SAclPolicy =
    policy === 'permit'
      ? 'Permit'
      : policy === 'deny'
        ? 'Deny'
        : activeStep === 'draft'
          ? 'Permit'
          : 'Deny';

  const sourceItems =
    activeStep === 'draft' ? [] : ['vlan-30-iot', 'vlan-40-vigi'];
  const destinationItems =
    activeStep === 'draft' || activeStep === 'source-selected'
      ? []
      : ['vlan-10-finance'];

  const editorFocus = getReelFocusProps('zone-acl.editor', focusRegion);
  const policyFocus = getReelFocusProps('zone-acl.policy-switch', focusRegion);
  const builderFocus = getReelFocusProps('zone-acl.builder', focusRegion);
  const bindingFocus = getReelFocusProps('zone-acl.binding', focusRegion);

  return (
    <SceneShellWrapper
      sceneId="zone-acl-policy"
      activeStep={activeStep}
      focusRegion={focusRegion}
      withShell={withShell}
      activeNavKey="acl"
      siteName={siteName}
      className={className}
      style={style}
    >
      <div {...editorFocus} data-agent-scene={agentId ?? 'scene.zoneAclPolicy'}>
        <SInlineRuleEditorLayout
          title="Edit Gateway ACL Policy"
          onBack={() => {}}
          onSubmit={() => {}}
          onCancel={() => {}}
          primaryText={activeStep === 'bound' ? 'Policy Bound' : 'Apply Rule'}
          footerExtra={
            <div {...bindingFocus} className="flex items-center gap-2 text-xs">
              <STag color="blue">Bound: ER8411-CoreGW</STag>
              <STag color="green">SG6654XHP · L3 ACL</STag>
              <span className="text-[var(--omada-text-secondary)] tabular-nums">
                Matched Packets: {activeStep === 'bound' ? '14,820 blocked' : '0 (preview)'}
              </span>
            </div>
          }
        >
          <div className="flex flex-col gap-4">
            <SInlineFormRow label="Rule Name">
              <SInput value={ruleName} readOnly aria-label="ACL Rule Name" />
            </SInlineFormRow>

            <div {...policyFocus}>
              <SInlineFormRow label="Policy Action">
                <SRadioGroup
                  variant="capsule"
                  value={effectivePolicy}
                  options={[
                    { label: 'Permit', value: 'Permit' },
                    { label: 'Deny', value: 'Deny' },
                  ]}
                />
              </SInlineFormRow>
            </div>

            <div {...builderFocus}>
              <SAclRuleBuilder
                policy={effectivePolicy}
                source={{ type: 'network', items: sourceItems }}
                onSourceChange={() => {}}
                destination={{ type: 'network', items: destinationItems }}
                onDestinationChange={() => {}}
                sourceTypeOptions={ENDPOINT_TYPES}
                destinationTypeOptions={ENDPOINT_TYPES}
                getItemsForType={(type) =>
                  type === 'ip-group' ? IP_GROUP_OBJECTS : NETWORK_OBJECTS
                }
              />
            </div>
          </div>
        </SInlineRuleEditorLayout>
      </div>
    </SceneShellWrapper>
  );
};
