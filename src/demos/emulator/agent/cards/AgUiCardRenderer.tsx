import React from 'react';
import type { AgUiCardPayload } from '../aguiProtocol';
import { ByosDashboardCard } from './ByosDashboardCard';
import { ByosReportCard } from './ByosReportCard';
import { ByosScriptCard } from './ByosScriptCard';
import { ClientDiagnosticCard } from './ClientDiagnosticCard';
import { DeviceQuickCard } from './DeviceQuickCard';
import { DryRunApprovalCard } from './DryRunApprovalCard';
import { TopologyQuickCard } from './TopologyQuickCard';

export interface AgUiCardRendererProps {
  conversationId: string;
  messageId: string;
  card: AgUiCardPayload;
}

export const AgUiCardRenderer: React.FC<AgUiCardRendererProps> = ({
  conversationId,
  messageId,
  card,
}) => {
  switch (card.kind) {
    case 'topology':
      return <TopologyQuickCard card={card} />;
    case 'device':
      return <DeviceQuickCard card={card} />;
    case 'client':
      return <ClientDiagnosticCard card={card} />;
    case 'approval':
      return (
        <DryRunApprovalCard
          conversationId={conversationId}
          messageId={messageId}
          card={card}
        />
      );
    case 'byos-dashboard':
      return <ByosDashboardCard card={card} />;
    case 'byos-report':
      return <ByosReportCard card={card} />;
    case 'byos-script':
      return <ByosScriptCard card={card} />;
    default:
      return null;
  }
};
