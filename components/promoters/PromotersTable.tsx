import type { Promoter } from '@/types/credit';
import { PanelCommon, PanelHeaderCommon } from '@/components/common/PanelCommon';
import { PersonCellCommon } from '@/components/common/PersonCellCommon';
import { TableCommon } from '@/components/common/TableCommon';
import tableStyles from '@/components/common/TableCommon.module.css';
import { formatShortDate } from '@/utils/common/formatDate';

interface PromotersTableProps {
  promoters: Promoter[];
}

export function PromotersTable({ promoters }: PromotersTableProps) {
  return (
    <PanelCommon aria-label="Ejecutivos registrados">
      <PanelHeaderCommon
        title="Ejecutivos registrados"
        description={`${promoters.length} ${promoters.length === 1 ? 'ejecutivo registrado' : 'ejecutivos registrados'} en esta sesión`}
      />
      <TableCommon
        label="Ejecutivos registrados"
        header={
          <tr>
            <th scope="col">Ejecutivo</th>
            <th scope="col">Fecha de nacimiento</th>
            <th scope="col">CURP</th>
            <th scope="col">Teléfono</th>
            <th scope="col">Dirección</th>
          </tr>
        }
      >
        {promoters.map(promoter => (
          <tr key={promoter.id}>
            <td>
              <PersonCellCommon name={promoter.name} meta={promoter.id} />
            </td>
            <td data-label="Fecha de nacimiento">{formatShortDate(promoter.birthDate)}</td>
            <td data-label="CURP">{promoter.curp}</td>
            <td data-label="Teléfono">{promoter.phone}</td>
            <td data-label="Dirección" className={tableStyles.wrap}>
              {promoter.street}, {promoter.neighborhood}, {promoter.municipality}, C.P. {promoter.postalCode}
            </td>
          </tr>
        ))}
      </TableCommon>
    </PanelCommon>
  );
}
