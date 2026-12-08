import { ArrowDown, ArrowUp, Check, Eye, EyeOff, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  createDefaultSiteMenusSettings,
  type SearchPurposeMode,
  type SearchShortcutAction,
  type SiteMenusSettings,
  type TopMenuActionType,
} from '../../types/realestate';

interface MenuSettingsEditorProps {
  value?: SiteMenusSettings;
  saving: boolean;
  onChange: (next: SiteMenusSettings) => void;
  onSave: (next: SiteMenusSettings) => void;
}

function slugifyTypeValue(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function MenuSettingsEditor({
  value,
  saving,
  onChange,
  onSave,
}: MenuSettingsEditorProps) {
  const defaults = createDefaultSiteMenusSettings();
  const menus: SiteMenusSettings = {
    topMenu: value?.topMenu ?? defaults.topMenu,
    showVisitButton: value?.showVisitButton ?? defaults.showVisitButton,
    visitButtonLabel: value?.visitButtonLabel || defaults.visitButtonLabel,
    searchPurposes: value?.searchPurposes ?? defaults.searchPurposes,
    searchPropertyTypes: value?.searchPropertyTypes ?? defaults.searchPropertyTypes,
    searchShortcuts: value?.searchShortcuts ?? defaults.searchShortcuts,
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    return copy;
  };

  return (
    <div className="space-y-8">
      {/* Header + Save / Restore */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#EFE7DA] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl text-[#14161A]">
            Menus Editáveis do Site & Busca
          </h2>
          <p className="text-xs text-[#8A8378]">
            Ative, oculte, renomeie, reordene, adicione ou remova itens do menu superior e dos
            seletores de busca (Pretensão, Tipo de Imóvel e Atalhos).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onChange(createDefaultSiteMenusSettings())}
            className="inline-flex items-center gap-2 px-5 min-h-[42px] rounded-full border border-[#EFE7DA] bg-[#FAF7F1] text-xs uppercase tracking-[0.14em] text-[#14161A] hover:border-[#B08D4C] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar padrão
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(menus)}
            className="inline-flex items-center gap-2 px-6 min-h-[42px] rounded-full bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.16em] hover:bg-[#B08D4C] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            {saving ? 'Salvando...' : 'Salvar menus'}
          </button>
        </div>
      </div>

      {/* 1. MENU SUPERIOR */}
      <section className="rounded-2xl bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl text-[#14161A]">1. Menu Superior (Barra do Topo)</h3>
            <p className="text-xs text-[#8A8378]">
              Links principais exibidos no cabeçalho desktop e no menu mobile.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...menus,
                topMenu: [
                  ...menus.topMenu,
                  {
                    id: `nav-${Date.now()}`,
                    label: 'Novo link',
                    enabled: true,
                    actionType: 'secao',
                    target: 'portfolio',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-4 min-h-[38px] rounded-full border border-[#14161A] text-xs uppercase tracking-[0.14em] hover:bg-[#14161A] hover:text-[#FAF7F1] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar item
          </button>
        </div>

        <div className="space-y-2.5">
          {menus.topMenu.map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-xl border p-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center ${
                item.enabled ? 'bg-[#FAF7F1] border-[#EFE7DA]' : 'bg-white border-dashed border-[#D8D0C5] opacity-70'
              }`}
            >
              <div className="lg:col-span-3">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  Texto no menu
                </label>
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const next = [...menus.topMenu];
                    next[idx] = { ...item, label: e.target.value };
                    onChange({ ...menus, topMenu: next });
                  }}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-sm"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  Tipo de ação
                </label>
                <select
                  value={item.actionType}
                  onChange={(e) => {
                    const next = [...menus.topMenu];
                    next[idx] = { ...item, actionType: e.target.value as TopMenuActionType };
                    onChange({ ...menus, topMenu: next });
                  }}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-sm"
                >
                  <option value="finalidade">Filtrar finalidade</option>
                  <option value="secao">Ir para seção da página</option>
                  <option value="url">Abrir rota ou URL</option>
                </select>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  Destino ({item.actionType === 'finalidade' ? 'venda / aluguel' : item.actionType === 'secao' ? 'id da seção' : '/rota ou https://'})
                </label>
                <input
                  type="text"
                  value={item.target}
                  onChange={(e) => {
                    const next = [...menus.topMenu];
                    next[idx] = { ...item, target: e.target.value };
                    onChange({ ...menus, topMenu: next });
                  }}
                  placeholder={
                    item.actionType === 'finalidade'
                      ? 'venda ou aluguel'
                      : item.actionType === 'secao'
                        ? 'empreendimentos / assessoria / localizacao'
                        : '/privacidade ou https://...'
                  }
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-sm"
                />
              </div>

              <div className="lg:col-span-3 flex items-center justify-end gap-1.5 pt-3 lg:pt-0">
                <button
                  type="button"
                  title={item.enabled ? 'Ocultar item' : 'Exibir item'}
                  onClick={() => {
                    const next = [...menus.topMenu];
                    next[idx] = { ...item, enabled: !item.enabled };
                    onChange({ ...menus, topMenu: next });
                  }}
                  className={`inline-flex items-center gap-1 px-3 h-9 rounded-full border text-[11px] cursor-pointer ${
                    item.enabled
                      ? 'bg-white border-[#B08D4C] text-[#14161A]'
                      : 'bg-white border-[#EFE7DA] text-[#8A8378]'
                  }`}
                >
                  {item.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {item.enabled ? 'Ativo' : 'Oculto'}
                </button>
                <button
                  type="button"
                  aria-label="Mover para cima"
                  onClick={() => onChange({ ...menus, topMenu: moveItem(menus.topMenu, idx, -1) })}
                  className="w-9 h-9 rounded-full bg-white border border-[#EFE7DA] flex items-center justify-center cursor-pointer hover:border-[#B08D4C]"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Mover para baixo"
                  onClick={() => onChange({ ...menus, topMenu: moveItem(menus.topMenu, idx, 1) })}
                  className="w-9 h-9 rounded-full bg-white border border-[#EFE7DA] flex items-center justify-center cursor-pointer hover:border-[#B08D4C]"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Remover item"
                  onClick={() => {
                    const next = menus.topMenu.filter((_, i) => i !== idx);
                    onChange({ ...menus, topMenu: next });
                  }}
                  className="w-9 h-9 rounded-full bg-[#FBF2F2] border border-[#E5C5C5] text-[#8C2F2F] flex items-center justify-center cursor-pointer hover:border-[#8C2F2F]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Visit CTA button in navbar */}
        <div className="pt-3 border-t border-[#EFE7DA] flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#14161A]">
            <input
              type="checkbox"
              checked={menus.showVisitButton}
              onChange={(e) => onChange({ ...menus, showVisitButton: e.target.checked })}
            />
            Exibir botão de ação à direita do menu superior
          </label>
          <input
            type="text"
            value={menus.visitButtonLabel}
            onChange={(e) => onChange({ ...menus, visitButtonLabel: e.target.value })}
            placeholder="Agendar Visita"
            className="min-h-[38px] px-3.5 rounded-lg bg-[#FAF7F1] border border-[#EFE7DA] text-sm min-w-[220px]"
          />
        </div>
      </section>

      {/* 2. PRETENSÃO DA BUSCA */}
      <section className="rounded-2xl bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl text-[#14161A]">2. Caixa “Pretensão” na Busca</h3>
            <p className="text-xs text-[#8A8378]">
              Opções do primeiro seletor da barra de busca (Comprar, Alugar, Novos, Código...).
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...menus,
                searchPurposes: [
                  ...menus.searchPurposes,
                  {
                    id: `purp-${Date.now()}`,
                    label: 'Nova opção',
                    enabled: true,
                    mode: 'todos',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-4 min-h-[38px] rounded-full border border-[#14161A] text-xs uppercase tracking-[0.14em] hover:bg-[#14161A] hover:text-[#FAF7F1] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar pretensão
          </button>
        </div>

        <div className="space-y-2.5">
          {menus.searchPurposes.map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-xl border p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center ${
                item.enabled ? 'bg-[#FAF7F1] border-[#EFE7DA]' : 'bg-white border-dashed border-[#D8D0C5] opacity-70'
              }`}
            >
              <div className="md:col-span-4">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  Rótulo exibido
                </label>
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const next = [...menus.searchPurposes];
                    next[idx] = { ...item, label: e.target.value };
                    onChange({ ...menus, searchPurposes: next });
                  }}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-sm"
                />
              </div>

              <div className="md:col-span-4">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  Comportamento da busca
                </label>
                <select
                  value={item.mode}
                  onChange={(e) => {
                    const next = [...menus.searchPurposes];
                    next[idx] = { ...item, mode: e.target.value as SearchPurposeMode };
                    onChange({ ...menus, searchPurposes: next });
                  }}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-sm"
                >
                  <option value="todos">Todos os imóveis</option>
                  <option value="venda">Comprar (Venda)</option>
                  <option value="aluguel">Alugar (Locação)</option>
                  <option value="temporada">Temporada</option>
                  <option value="novos">Novos (Empreendimentos)</option>
                  <option value="codigo">Buscar por Código</option>
                </select>
              </div>

              <div className="md:col-span-4 flex items-center justify-end gap-1.5 pt-2 md:pt-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = [...menus.searchPurposes];
                    next[idx] = { ...item, enabled: !item.enabled };
                    onChange({ ...menus, searchPurposes: next });
                  }}
                  className={`inline-flex items-center gap-1 px-3 h-9 rounded-full border text-[11px] cursor-pointer ${
                    item.enabled
                      ? 'bg-white border-[#B08D4C] text-[#14161A]'
                      : 'bg-white border-[#EFE7DA] text-[#8A8378]'
                  }`}
                >
                  {item.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {item.enabled ? 'Ativo' : 'Oculto'}
                </button>
                <button
                  type="button"
                  aria-label="Mover para cima"
                  onClick={() =>
                    onChange({ ...menus, searchPurposes: moveItem(menus.searchPurposes, idx, -1) })
                  }
                  className="w-9 h-9 rounded-full bg-white border border-[#EFE7DA] flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Mover para baixo"
                  onClick={() =>
                    onChange({ ...menus, searchPurposes: moveItem(menus.searchPurposes, idx, 1) })
                  }
                  className="w-9 h-9 rounded-full bg-white border border-[#EFE7DA] flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Remover pretensão"
                  onClick={() => {
                    const next = menus.searchPurposes.filter((_, i) => i !== idx);
                    onChange({ ...menus, searchPurposes: next });
                  }}
                  className="w-9 h-9 rounded-full bg-[#FBF2F2] border border-[#E5C5C5] text-[#8C2F2F] flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. TIPOS DE IMÓVEL NA BUSCA & CHECKBOXES */}
      <section className="rounded-2xl bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl text-[#14161A]">
              3. Caixa “Tipo imóvel” (Checkboxes & Categorias)
            </h3>
            <p className="text-xs text-[#8A8378]">
              Define as caixas de seleção da busca e também os tipos disponíveis ao cadastrar um
              imóvel.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const id = `type-${Date.now()}`;
              onChange({
                ...menus,
                searchPropertyTypes: [
                  ...menus.searchPropertyTypes,
                  {
                    id,
                    label: 'Novo tipo',
                    value: `tipo-${Date.now().toString().slice(-4)}`,
                    category: 'Residencial',
                    enabled: true,
                  },
                ],
              });
            }}
            className="inline-flex items-center gap-1.5 px-4 min-h-[38px] rounded-full border border-[#14161A] text-xs uppercase tracking-[0.14em] hover:bg-[#14161A] hover:text-[#FAF7F1] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar tipo
          </button>
        </div>

        <div className="space-y-2.5">
          {menus.searchPropertyTypes.map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-xl border p-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center ${
                item.enabled ? 'bg-[#FAF7F1] border-[#EFE7DA]' : 'bg-white border-dashed border-[#D8D0C5] opacity-70'
              }`}
            >
              <div className="lg:col-span-4">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  Nome exibido (ex.: Apartamento duplex)
                </label>
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const nextLabel = e.target.value;
                    const next = [...menus.searchPropertyTypes];
                    const isAutoSlug = item.value.startsWith('tipo-') || item.value === slugifyTypeValue(item.label);
                    next[idx] = {
                      ...item,
                      label: nextLabel,
                      value: isAutoSlug && nextLabel.trim() ? slugifyTypeValue(nextLabel) : item.value,
                    };
                    onChange({ ...menus, searchPropertyTypes: next });
                  }}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-sm"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  Grupo / Categoria
                </label>
                <input
                  type="text"
                  value={item.category}
                  onChange={(e) => {
                    const next = [...menus.searchPropertyTypes];
                    next[idx] = { ...item, category: e.target.value };
                    onChange({ ...menus, searchPropertyTypes: next });
                  }}
                  placeholder="Residencial / Comercial / Rural"
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-sm"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  Chave interna
                </label>
                <input
                  type="text"
                  value={item.value}
                  onChange={(e) => {
                    const next = [...menus.searchPropertyTypes];
                    next[idx] = { ...item, value: slugifyTypeValue(e.target.value) };
                    onChange({ ...menus, searchPropertyTypes: next });
                  }}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-xs font-mono"
                />
              </div>

              <div className="lg:col-span-3 flex items-center justify-end gap-1.5 pt-2 lg:pt-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = [...menus.searchPropertyTypes];
                    next[idx] = { ...item, enabled: !item.enabled };
                    onChange({ ...menus, searchPropertyTypes: next });
                  }}
                  className={`inline-flex items-center gap-1 px-3 h-9 rounded-full border text-[11px] cursor-pointer ${
                    item.enabled
                      ? 'bg-white border-[#B08D4C] text-[#14161A]'
                      : 'bg-white border-[#EFE7DA] text-[#8A8378]'
                  }`}
                >
                  {item.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {item.enabled ? 'Ativo' : 'Oculto'}
                </button>
                <button
                  type="button"
                  aria-label="Mover para cima"
                  onClick={() =>
                    onChange({
                      ...menus,
                      searchPropertyTypes: moveItem(menus.searchPropertyTypes, idx, -1),
                    })
                  }
                  className="w-9 h-9 rounded-full bg-white border border-[#EFE7DA] flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Mover para baixo"
                  onClick={() =>
                    onChange({
                      ...menus,
                      searchPropertyTypes: moveItem(menus.searchPropertyTypes, idx, 1),
                    })
                  }
                  className="w-9 h-9 rounded-full bg-white border border-[#EFE7DA] flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Remover tipo"
                  onClick={() => {
                    const next = menus.searchPropertyTypes.filter((_, i) => i !== idx);
                    onChange({ ...menus, searchPropertyTypes: next });
                  }}
                  className="w-9 h-9 rounded-full bg-[#FBF2F2] border border-[#E5C5C5] text-[#8C2F2F] flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. ATALHOS ABAIXO DA BARRA DE BUSCA */}
      <section className="rounded-2xl bg-[#FFFDF9] border border-[#EFE7DA] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl text-[#14161A]">
              4. Botões de Atalho abaixo da Busca
            </h3>
            <p className="text-xs text-[#8A8378]">
              Botões rápidos centralizados logo abaixo da barra de busca (ex.: Busca por código,
              Troca e Permuta, Lançamentos).
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...menus,
                searchShortcuts: [
                  ...menus.searchShortcuts,
                  {
                    id: `sc-${Date.now()}`,
                    label: 'Novo atalho',
                    enabled: true,
                    actionType: 'destaque',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-4 min-h-[38px] rounded-full border border-[#14161A] text-xs uppercase tracking-[0.14em] hover:bg-[#14161A] hover:text-[#FAF7F1] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar atalho
          </button>
        </div>

        <div className="space-y-2.5">
          {menus.searchShortcuts.map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-xl border p-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center ${
                item.enabled ? 'bg-[#FAF7F1] border-[#EFE7DA]' : 'bg-white border-dashed border-[#D8D0C5] opacity-70'
              }`}
            >
              <div className="lg:col-span-4">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  Texto do botão
                </label>
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const next = [...menus.searchShortcuts];
                    next[idx] = { ...item, label: e.target.value };
                    onChange({ ...menus, searchShortcuts: next });
                  }}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-sm"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  Ação ao clicar
                </label>
                <select
                  value={item.actionType}
                  onChange={(e) => {
                    const next = [...menus.searchShortcuts];
                    next[idx] = { ...item, actionType: e.target.value as SearchShortcutAction };
                    onChange({ ...menus, searchShortcuts: next });
                  }}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-sm"
                >
                  <option value="codigo">Focar busca por código</option>
                  <option value="permuta">Filtrar imóveis com permuta</option>
                  <option value="lancamentos">Ir para Lançamentos</option>
                  <option value="destaque">Ir para Destaques</option>
                  <option value="url">Abrir URL / seção personalizada</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#8A8378] mb-1">
                  URL / Seção (se URL)
                </label>
                <input
                  type="text"
                  disabled={item.actionType !== 'url'}
                  value={item.target || ''}
                  onChange={(e) => {
                    const next = [...menus.searchShortcuts];
                    next[idx] = { ...item, target: e.target.value };
                    onChange({ ...menus, searchShortcuts: next });
                  }}
                  placeholder="#atendimento"
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white border border-[#EFE7DA] text-sm disabled:opacity-50"
                />
              </div>

              <div className="lg:col-span-3 flex items-center justify-end gap-1.5 pt-2 lg:pt-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = [...menus.searchShortcuts];
                    next[idx] = { ...item, enabled: !item.enabled };
                    onChange({ ...menus, searchShortcuts: next });
                  }}
                  className={`inline-flex items-center gap-1 px-3 h-9 rounded-full border text-[11px] cursor-pointer ${
                    item.enabled
                      ? 'bg-white border-[#B08D4C] text-[#14161A]'
                      : 'bg-white border-[#EFE7DA] text-[#8A8378]'
                  }`}
                >
                  {item.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {item.enabled ? 'Ativo' : 'Oculto'}
                </button>
                <button
                  type="button"
                  aria-label="Mover para cima"
                  onClick={() =>
                    onChange({ ...menus, searchShortcuts: moveItem(menus.searchShortcuts, idx, -1) })
                  }
                  className="w-9 h-9 rounded-full bg-white border border-[#EFE7DA] flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Mover para baixo"
                  onClick={() =>
                    onChange({ ...menus, searchShortcuts: moveItem(menus.searchShortcuts, idx, 1) })
                  }
                  className="w-9 h-9 rounded-full bg-white border border-[#EFE7DA] flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Remover atalho"
                  onClick={() => {
                    const next = menus.searchShortcuts.filter((_, i) => i !== idx);
                    onChange({ ...menus, searchShortcuts: next });
                  }}
                  className="w-9 h-9 rounded-full bg-[#FBF2F2] border border-[#E5C5C5] text-[#8C2F2F] flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
