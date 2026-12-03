/* FROZEN COPY for the V1 Request detail page (TicketDrawer.tsx), taken 27 Nov 2026 before the
   shared panel moved to ronak-patel's design. V1 is final: do not edit, and do not import this from
   any other page. */
import { ChevronDown, ChevronUp, ChevronRight, Tag, Pin as PinIcon, Maximize2, X } from 'lucide-react';
import { Tooltip, TooltipTrigger, TooltipContent } from '../ui/tooltip';
import { Fragment, useEffect, useState } from 'react';
import { DEMO_CUSTOM_FORM_FIELDS } from '../demoCustomFields';
import { DescriptionExpandModal } from '../DescriptionExpandModal';
import { toast } from 'sonner';

interface AdditionalFieldsAccordionProps {
  additionalFieldsExpanded: boolean;
  setAdditionalFieldsExpanded: (expanded: boolean) => void;
  additionalFieldsTab: 'form' | 'system';
  setAdditionalFieldsTab: (tab: 'form' | 'system') => void;
  showMoreSystemFields: boolean;
  setShowMoreSystemFields: (show: boolean) => void;
  propertiesSearchQuery: string;
  additionalFieldsRef: React.RefObject<HTMLDivElement>;
  
  // Form field dropdowns
  showProjectNameDropdown: boolean;
  setShowProjectNameDropdown: (show: boolean) => void;
  showCostCenterDropdown: boolean;
  setShowCostCenterDropdown: (show: boolean) => void;
  showBuildingDropdown: boolean;
  setShowBuildingDropdown: (show: boolean) => void;
  showRequestChannelDropdown: boolean;
  setShowRequestChannelDropdown: (show: boolean) => void;
  
  // Selected values
  selectedProjectName: string;
  setSelectedProjectName: (name: string) => void;
  selectedCostCenter: string;
  setSelectedCostCenter: (center: string) => void;
  selectedBuilding: string;
  setSelectedBuilding: (building: string) => void;
  selectedRequestChannel: string;
  setSelectedRequestChannel: (channel: string) => void;
  companyValue: string;
  setCompanyValue: (value: string) => void;
  
  // Options
  projectNameOptions: any[];
  costCenterOptions: any[];
  buildingOptions: any[];
  requestChannelOptions: any[];
  
  // Refs
  projectNameDropdownRef: React.RefObject<HTMLDivElement>;
  costCenterDropdownRef: React.RefObject<HTMLDivElement>;
  buildingDropdownRef: React.RefObject<HTMLDivElement>;
  requestChannelDropdownRef: React.RefObject<HTMLDivElement>;
  
  // Helper functions
  getFilteredAdditionalFormFields: () => string[];
  getFilteredAdditionalFields: () => string[];
  togglePinField: (field: string) => void;
  getCurrentProjectNameColor: () => string;
  getCurrentCostCenterColor: () => string;
  getCurrentRequestChannelColor: () => string;
  
  // Pinned fields
  pinnedFields: string[];

  // Render the asset-specific system fields instead of the ticket ones
  assetMode?: boolean;
  // Render the purchase-specific system fields
  purchaseMode?: boolean;
  // Append the 50+ demo custom form fields (ticket detail page only)
  demoCustomFields?: boolean;
}

export function AdditionalFieldsAccordion(props: AdditionalFieldsAccordionProps) {
  const {
    additionalFieldsExpanded,
    setAdditionalFieldsExpanded,
    additionalFieldsTab,
    setAdditionalFieldsTab,
    showMoreSystemFields,
    setShowMoreSystemFields,
    propertiesSearchQuery,
    additionalFieldsRef,
    showProjectNameDropdown,
    setShowProjectNameDropdown,
    showCostCenterDropdown,
    setShowCostCenterDropdown,
    showBuildingDropdown,
    setShowBuildingDropdown,
    showRequestChannelDropdown,
    setShowRequestChannelDropdown,
    selectedProjectName,
    setSelectedProjectName,
    selectedCostCenter,
    setSelectedCostCenter,
    selectedBuilding,
    setSelectedBuilding,
    selectedRequestChannel,
    setSelectedRequestChannel,
    companyValue,
    setCompanyValue,
    projectNameOptions,
    costCenterOptions,
    buildingOptions,
    requestChannelOptions,
    projectNameDropdownRef,
    costCenterDropdownRef,
    buildingDropdownRef,
    requestChannelDropdownRef,
    getFilteredAdditionalFormFields,
    getFilteredAdditionalFields,
    togglePinField,
    getCurrentProjectNameColor,
    getCurrentCostCenterColor,
    getCurrentRequestChannelColor,
    pinnedFields,
    assetMode = false,
    purchaseMode = false,
    demoCustomFields = false,
  } = props;

  // Collapse the long custom-field list until the user clicks "View more"
  const [showAllFormFields, setShowAllFormFields] = useState(false);
  // Description custom field (single-line + expandable rich editor)
  const [descriptionValue, setDescriptionValue] = useState('');
  const [showDescriptionExpand, setShowDescriptionExpand] = useState(false);
  // Centered popup showing ALL form fields two-per-row
  const [showExpandFields, setShowExpandFields] = useState(false);
  // User-created custom fields are editable — edited values live here,
  // falling back to the mock defaults (shared by the accordion + popup).
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});
  const customVal = (label: string, fallback: string) => customFieldValues[label] ?? fallback;
  const setCustomVal = (label: string, value: string) =>
    setCustomFieldValues((prev) => ({ ...prev, [label]: value }));
  // The popup edits a DRAFT; values reach the accordion only on Update.
  const [draftFields, setDraftFields] = useState<Record<string, string>>({});
  const setDraft = (label: string, value: string) =>
    setDraftFields((prev) => ({ ...prev, [label]: value }));
  const openExpandFields = () => {
    const d: Record<string, string> = {
      'Project Name': selectedProjectName,
      'Cost Center': selectedCostCenter,
      'Business Unit': companyValue,
      'Building': selectedBuilding,
      'Request Channel': selectedRequestChannel,
      'Description': descriptionValue,
    };
    for (const f of DEMO_CUSTOM_FORM_FIELDS) d[f.label] = customVal(f.label, f.value);
    setDraftFields(d);
    setShowExpandFields(true);
  };
  const applyExpandFields = () => {
    setSelectedProjectName(draftFields['Project Name']);
    setSelectedCostCenter(draftFields['Cost Center']);
    setCompanyValue(draftFields['Business Unit']);
    setSelectedBuilding(draftFields['Building']);
    setSelectedRequestChannel(draftFields['Request Channel']);
    setDescriptionValue(draftFields['Description']);
    setCustomFieldValues((prev) => {
      const next = { ...prev };
      for (const f of DEMO_CUSTOM_FORM_FIELDS) next[f.label] = draftFields[f.label] ?? f.value;
      return next;
    });
    setShowExpandFields(false);
    toast.success('Form fields updated');
  };

  useEffect(() => {
    // Close dropdowns when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      // Project Name dropdown
      if (showProjectNameDropdown && projectNameDropdownRef.current && !projectNameDropdownRef.current.contains(event.target as Node)) {
        setShowProjectNameDropdown(false);
      }
      
      // Cost Center dropdown
      if (showCostCenterDropdown && costCenterDropdownRef.current && !costCenterDropdownRef.current.contains(event.target as Node)) {
        setShowCostCenterDropdown(false);
      }
      
      // Building dropdown
      if (showBuildingDropdown && buildingDropdownRef.current && !buildingDropdownRef.current.contains(event.target as Node)) {
        setShowBuildingDropdown(false);
      }
      
      // Request Channel dropdown
      if (showRequestChannelDropdown && requestChannelDropdownRef.current && !requestChannelDropdownRef.current.contains(event.target as Node)) {
        setShowRequestChannelDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [
    showProjectNameDropdown,
    showCostCenterDropdown,
    showBuildingDropdown,
    showRequestChannelDropdown,
    projectNameDropdownRef,
    costCenterDropdownRef,
    buildingDropdownRef,
    requestChannelDropdownRef,
    setShowProjectNameDropdown,
    setShowCostCenterDropdown,
    setShowBuildingDropdown,
    setShowRequestChannelDropdown
  ]);

  return (
    <div className="border border-[color:var(--detail-border,#DFE5ED)] rounded-lg" ref={additionalFieldsRef}>
      {/* Header pins just under the panel's sticky search header (86px tall)
          while the long field list scrolls beneath it in the common panel scroll. */}
      <div className="sticky top-[85px] z-40 rounded-t-lg bg-[color:var(--page-background-color,#fff)]">
        <div
          onClick={() => setAdditionalFieldsExpanded(!additionalFieldsExpanded)}
          className="w-full p-4 flex items-center justify-between hover:bg-[color:var(--dropdown-hover-background,#F8F9FB)] transition-colors rounded-lg cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Tag size={16} className="text-[color:var(--detail-text,#364658)]" />
            <h3 className="text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">Additional Fields</h3>
          </div>
          <div className="flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={(e) => { e.stopPropagation(); openExpandFields(); }}
                  className="p-1 rounded text-[color:var(--detail-text-muted,#7B8FA5)] hover:bg-[color:var(--detail-segment-active-bg,#EDF0F3)] hover:text-[color:var(--detail-text,#364658)] transition-colors"
                >
                  <Maximize2 size={14} />
                </button>
              </TooltipTrigger>
              <TooltipContent>Expand fields</TooltipContent>
            </Tooltip>
            {additionalFieldsExpanded ? (
              <ChevronDown size={16} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />
            ) : (
              <ChevronRight size={16} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />
            )}
          </div>
        </div>

      </div>

      {(additionalFieldsExpanded || propertiesSearchQuery) && (
        <div className="px-4 pb-4 pt-3">
          {/* Form Fields (System Fields were moved under the main Fields accordion) */}
          <div className="space-y-3">
              {getFilteredAdditionalFormFields().includes('Project Name') && (
              <div className="flex items-center justify-between gap-3">
                <div className="text-[12px] text-[color:var(--detail-text-secondary,#4A5568)] flex-shrink-0 w-[120px] group/label flex items-center gap-1">
                  <span>Project Name</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={(e) => { e.stopPropagation(); togglePinField('Project Name'); }}
                        className="flex items-center"
                      >
                        <PinIcon
                          size={14}
                          className={`transition-opacity ${pinnedFields.includes('Project Name') ? 'text-[color:var(--detail-accent,#3D8BD0)] opacity-100' : 'text-[color:var(--detail-text-muted,#7B8FA5)] opacity-0 group-hover/label:opacity-100'}`}
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {pinnedFields.includes('Project Name') ? 'Unpin this field' : 'Pin this field on top'}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="group relative flex-1" ref={projectNameDropdownRef}>
                  <div 
                    className="absolute left-3 top-1/2 -translate-y-1/2 size-2 rounded-full pointer-events-none z-10"
                    style={{ backgroundColor: getCurrentProjectNameColor() }}
                  ></div>
                  <button
                    className="w-full pl-6 pr-8 py-2 text-[13px] text-[color:var(--detail-text,#364658)] bg-transparent border-none rounded-md cursor-pointer hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] focus:outline-none focus:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] transition-colors text-left"
                    onClick={() => setShowProjectNameDropdown(!showProjectNameDropdown)}
                  >
                    {selectedProjectName}
                  </button>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-muted,#7B8FA5)] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {showProjectNameDropdown && (
                    <div className="absolute top-full right-0 mt-1 w-max min-w-[200px] bg-[color:var(--dropdown-background,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-2 z-50">
                      {projectNameOptions.map((option) => (
                        <button
                          key={option.label}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] text-left transition-colors"
                          onClick={() => {
                            setSelectedProjectName(option.label);
                            setShowProjectNameDropdown(false);
                          }}
                        >
                          <div 
                            className="size-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: option.color }}
                          />
                          <span className="text-[13px] text-[color:var(--detail-text,#364658)] truncate">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              )}

              {getFilteredAdditionalFormFields().includes('Cost Center') && (
              <div className="flex items-center justify-between gap-3">
                <div className="text-[12px] text-[color:var(--detail-text-secondary,#4A5568)] flex-shrink-0 w-[120px] group/label flex items-center gap-1">
                  <span>Cost Center</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={(e) => { e.stopPropagation(); togglePinField('Cost Center'); }}
                        className="flex items-center"
                      >
                        <PinIcon
                          size={14}
                          className={`transition-opacity ${pinnedFields.includes('Cost Center') ? 'text-[color:var(--detail-accent,#3D8BD0)] opacity-100' : 'text-[color:var(--detail-text-muted,#7B8FA5)] opacity-0 group-hover/label:opacity-100'}`}
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {pinnedFields.includes('Cost Center') ? 'Unpin this field' : 'Pin this field on top'}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="group relative flex-1" ref={costCenterDropdownRef}>
                  <div 
                    className="absolute left-3 top-1/2 -translate-y-1/2 size-2 rounded-full pointer-events-none z-10"
                    style={{ backgroundColor: getCurrentCostCenterColor() }}
                  ></div>
                  <button
                    className="w-full pl-6 pr-8 py-2 text-[13px] text-[color:var(--detail-text,#364658)] bg-transparent border-none rounded-md cursor-pointer hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] focus:outline-none focus:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] transition-colors text-left"
                    onClick={() => setShowCostCenterDropdown(!showCostCenterDropdown)}
                  >
                    {selectedCostCenter}
                  </button>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-muted,#7B8FA5)] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {showCostCenterDropdown && (
                    <div className="absolute top-full right-0 mt-1 w-max min-w-[200px] bg-[color:var(--dropdown-background,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-2 z-50">
                      {costCenterOptions.map((option) => (
                        <button
                          key={option.label}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] text-left transition-colors"
                          onClick={() => {
                            setSelectedCostCenter(option.label);
                            setShowCostCenterDropdown(false);
                          }}
                        >
                          <div 
                            className="size-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: option.color }}
                          />
                          <span className="text-[13px] text-[color:var(--detail-text,#364658)] truncate">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              )}

              {getFilteredAdditionalFormFields().includes('Business Unit') && (
              <div className="flex items-center justify-between gap-3">
                <div className="text-[12px] text-[color:var(--detail-text-secondary,#4A5568)] flex-shrink-0 w-[120px] group/label flex items-center gap-1">
                  <span>Business Unit</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={(e) => { e.stopPropagation(); togglePinField('Business Unit'); }}
                        className="flex items-center"
                      >
                        <PinIcon
                          size={14}
                          className={`transition-opacity ${pinnedFields.includes('Business Unit') ? 'text-[color:var(--detail-accent,#3D8BD0)] opacity-100' : 'text-[color:var(--detail-text-muted,#7B8FA5)] opacity-0 group-hover/label:opacity-100'}`}
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {pinnedFields.includes('Business Unit') ? 'Unpin this field' : 'Pin this field on top'}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <input
                  type="text"
                  value={companyValue}
                  onChange={(e) => setCompanyValue(e.target.value)}
                  className="flex-1 px-3 py-2 text-[13px] text-[color:var(--detail-text,#364658)] rounded hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)] focus:border-transparent focus:bg-[color:var(--page-background-color,#fff)]"
                />
              </div>
              )}

              {getFilteredAdditionalFormFields().includes('Building') && (
              <div className="flex items-center justify-between gap-3">
                <div className="text-[12px] text-[color:var(--detail-text-secondary,#4A5568)] flex-shrink-0 w-[120px] group/label flex items-center gap-1">
                  <span>Building</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={(e) => { e.stopPropagation(); togglePinField('Building'); }}
                        className="flex items-center"
                      >
                        <PinIcon
                          size={14}
                          className={`transition-opacity ${pinnedFields.includes('Building') ? 'text-[color:var(--detail-accent,#3D8BD0)] opacity-100' : 'text-[color:var(--detail-text-muted,#7B8FA5)] opacity-0 group-hover/label:opacity-100'}`}
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {pinnedFields.includes('Building') ? 'Unpin this field' : 'Pin this field on top'}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="group relative flex-1" ref={buildingDropdownRef}>
                  <button
                    className="w-full pl-3 pr-8 py-2 text-[13px] text-[color:var(--detail-text,#364658)] rounded-md hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)] focus:border-transparent focus:bg-[color:var(--page-background-color,#fff)] text-left"
                    onClick={() => setShowBuildingDropdown(!showBuildingDropdown)}
                  >
                    {selectedBuilding}
                  </button>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-muted,#7B8FA5)] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {showBuildingDropdown && (
                    <div className="absolute top-full right-0 mt-1 w-full bg-[color:var(--dropdown-background,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-2 z-50">
                      {buildingOptions.map((option) => (
                        <button
                          key={option.label}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] text-left transition-colors"
                          onClick={() => {
                            setSelectedBuilding(option.label);
                            setShowBuildingDropdown(false);
                          }}
                        >
                          <span className="text-[13px] text-[color:var(--detail-text,#364658)] truncate">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              )}

              {getFilteredAdditionalFormFields().includes('Request Channel') && (
              <div className="flex items-center justify-between gap-3">
                <div className="text-[12px] text-[color:var(--detail-text-secondary,#4A5568)] flex-shrink-0 w-[120px] group/label flex items-center gap-1">
                  <span>Request Channel</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={(e) => { e.stopPropagation(); togglePinField('Request Channel'); }}
                        className="flex items-center"
                      >
                        <PinIcon
                          size={14}
                          className={`transition-opacity ${pinnedFields.includes('Request Channel') ? 'text-[color:var(--detail-accent,#3D8BD0)] opacity-100' : 'text-[color:var(--detail-text-muted,#7B8FA5)] opacity-0 group-hover/label:opacity-100'}`}
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {pinnedFields.includes('Request Channel') ? 'Unpin this field' : 'Pin this field on top'}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="group relative flex-1" ref={requestChannelDropdownRef}>
                  <div 
                    className="absolute left-3 top-1/2 -translate-y-1/2 size-2 rounded-full pointer-events-none z-10"
                    style={{ backgroundColor: getCurrentRequestChannelColor() }}
                  ></div>
                  <button
                    className="w-full pl-6 pr-8 py-2 text-[13px] text-[color:var(--detail-text,#364658)] bg-transparent border-none rounded-md cursor-pointer hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] focus:outline-none focus:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] transition-colors text-left"
                    onClick={() => setShowRequestChannelDropdown(!showRequestChannelDropdown)}
                  >
                    {selectedRequestChannel}
                  </button>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-muted,#7B8FA5)] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {showRequestChannelDropdown && (
                    <div className="absolute top-full right-0 mt-1 w-max min-w-[200px] bg-[color:var(--dropdown-background,#fff)] rounded-lg shadow-lg border border-[color:var(--detail-border,#DFE5ED)] py-2 z-50">
                      {requestChannelOptions.map((option) => (
                        <button
                          key={option.label}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] text-left transition-colors"
                          onClick={() => {
                            setSelectedRequestChannel(option.label);
                            setShowRequestChannelDropdown(false);
                          }}
                        >
                          <div 
                            className="size-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: option.color }}
                          />
                          <span className="text-[13px] text-[color:var(--detail-text,#364658)] truncate">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              )}

              {demoCustomFields && (!propertiesSearchQuery || 'description'.includes(propertiesSearchQuery.toLowerCase())) && (
                <div className="flex items-center justify-between gap-3">
                  <div className="text-[12px] text-[color:var(--detail-text-secondary,#4A5568)] flex-shrink-0 w-[120px]">Description</div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => setShowDescriptionExpand(true)}
                        className="flex-1 min-w-0 flex items-center justify-between gap-2 px-3 py-2 text-[13px] rounded hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] transition-colors text-left"
                      >
                        <span className={`truncate ${descriptionValue ? 'text-[color:var(--detail-text,#364658)]' : 'text-[color:var(--detail-text-faint,#9CA3AF)]'}`}>
                          {descriptionValue || 'Add description'}
                        </span>
                        <Maximize2 size={14} className="text-[color:var(--detail-text-muted,#7B8FA5)] flex-shrink-0" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[280px]">
                      {descriptionValue
                        ? (descriptionValue.length > 240
                            ? descriptionValue.slice(0, 240).trimEnd() + '…'
                            : descriptionValue)
                        : 'Add description'}
                    </TooltipContent>
                  </Tooltip>
                </div>
              )}

              {demoCustomFields && (() => {
                // Pinned custom fields move to the top "Pinned Fields" section,
                // so drop them here; also honour the top search box.
                const matches = DEMO_CUSTOM_FORM_FIELDS.filter(
                  (f) =>
                    !pinnedFields.includes(f.label) &&
                    (!propertiesSearchQuery || f.label.toLowerCase().includes(propertiesSearchQuery.toLowerCase()))
                );
                // Collapsed view shows the first custom field (5 built-in + 1 = 6
                // fields) and a "View more"; search or expand shows the full list.
                const expanded = !!propertiesSearchQuery || showAllFormFields;
                const visible = expanded ? matches : matches.slice(0, 1);
                return (
                  <>
                    {visible.map((f, i) => (
                      <Fragment key={f.label}>
                      {/* Group header — the form-builder separator the admin placed between sections */}
                      {f.group && (i === 0 || visible[i - 1].group !== f.group) && (
                        <div className="mt-3 border-t border-[color:var(--detail-border-soft,#EEF1F4)] pt-5 pb-0.5">
                          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[color:var(--page-text-color,#1E293B)]">{f.group}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-[12px] text-[color:var(--detail-text-secondary,#4A5568)] flex-shrink-0 w-[120px] group/label flex items-center gap-1">
                          <span>{f.label}</span>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                onClick={(e) => { e.stopPropagation(); togglePinField(f.label); }}
                                className="flex items-center"
                              >
                                <PinIcon
                                  size={14}
                                  className={`transition-opacity ${pinnedFields.includes(f.label) ? 'text-[color:var(--detail-accent,#3D8BD0)] opacity-100' : 'text-[color:var(--detail-text-muted,#7B8FA5)] opacity-0 group-hover/label:opacity-100'}`}
                                />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              {pinnedFields.includes(f.label) ? 'Unpin this field' : 'Pin this field on top'}
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <div className="flex-1 min-w-0 relative">
                          {f.color && (
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 size-2 rounded-full pointer-events-none z-10" style={{ backgroundColor: f.color }} />
                          )}
                          <input
                            type="text"
                            value={customVal(f.label, f.value)}
                            onChange={(e) => setCustomVal(f.label, e.target.value)}
                            className={`w-full ${f.color ? 'pl-6' : 'pl-3'} pr-3 py-2 text-[13px] text-[color:var(--detail-text,#364658)] bg-transparent rounded hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)] focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)] focus:border-transparent focus:bg-[color:var(--page-background-color,#fff)] transition-colors`}
                          />
                        </div>
                      </div>
                      </Fragment>
                    ))}
                    {!propertiesSearchQuery && !showAllFormFields && matches.length > 1 && (
                      <div>
                        <button
                          onClick={() => setShowAllFormFields(true)}
                          className="text-[13px] text-[color:var(--page-link-color,#3D8BD0)] hover:text-[color:var(--page-link-color,#2563EB)] font-medium flex items-center gap-1 transition-colors"
                        >
                          View more
                          <ChevronDown size={14} />
                        </button>
                      </div>
                    )}
                    {!propertiesSearchQuery && showAllFormFields && (
                      <div>
                        <button
                          onClick={() => setShowAllFormFields(false)}
                          className="text-[13px] text-[color:var(--page-link-color,#3D8BD0)] hover:text-[color:var(--page-link-color,#2563EB)] font-medium flex items-center gap-1 transition-colors"
                        >
                          View less
                          <ChevronUp size={14} />
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}
          </div>
        </div>
      )}

      <DescriptionExpandModal
        isOpen={showDescriptionExpand}
        onClose={() => setShowDescriptionExpand(false)}
        value={descriptionValue}
        onChange={setDescriptionValue}
      />

      {/* Expanded Form Fields popup — every field in a two-column grid */}
      {showExpandFields && (
        <div className="fixed inset-0 z-[10002] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowExpandFields(false)} />
          <div className="relative bg-[color:var(--page-background-color,#fff)] rounded-xl shadow-2xl w-full max-w-[720px] max-h-[82vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-[color:var(--detail-border,#E5E7EB)] flex-shrink-0">
              <h2 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">Form Fields</h2>
              <button onClick={() => setShowExpandFields(false)} className="flex size-8 flex-shrink-0 items-center justify-center rounded transition-colors hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] text-[color:var(--detail-text-secondary,#6B7280)] hover:text-[color:var(--page-text-color,#111827)]">
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto px-5 py-4">
              <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                <div>
                  <label className="block text-[13px] text-[color:var(--detail-text,#364658)] mb-1.5">Project Name</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 size-2 rounded-full pointer-events-none z-10" style={{ backgroundColor: projectNameOptions.find((o) => o.label === draftFields['Project Name'])?.color || getCurrentProjectNameColor() }} />
                    <select
                      value={draftFields['Project Name'] ?? selectedProjectName}
                      onChange={(e) => setDraft('Project Name', e.target.value)}
                      className="app-select w-full pl-7 pr-3 py-2 text-[13px] text-[color:var(--detail-text,#364658)] border border-[color:var(--field-border-color,#DFE5ED)] rounded bg-[color:var(--page-background-color,#fff)] focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)] focus:border-transparent"
                    >
                      {projectNameOptions.map((o) => (
                        <option key={o.label} value={o.label}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] text-[color:var(--detail-text,#364658)] mb-1.5">Cost Center</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 size-2 rounded-full pointer-events-none z-10" style={{ backgroundColor: costCenterOptions.find((o) => o.label === draftFields['Cost Center'])?.color || getCurrentCostCenterColor() }} />
                    <select
                      value={draftFields['Cost Center'] ?? selectedCostCenter}
                      onChange={(e) => setDraft('Cost Center', e.target.value)}
                      className="app-select w-full pl-7 pr-3 py-2 text-[13px] text-[color:var(--detail-text,#364658)] border border-[color:var(--field-border-color,#DFE5ED)] rounded bg-[color:var(--page-background-color,#fff)] focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)] focus:border-transparent"
                    >
                      {costCenterOptions.map((o) => (
                        <option key={o.label} value={o.label}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] text-[color:var(--detail-text,#364658)] mb-1.5">Business Unit</label>
                  <input
                    type="text"
                    value={draftFields['Business Unit'] ?? companyValue}
                    onChange={(e) => setDraft('Business Unit', e.target.value)}
                    className="w-full px-3 py-2 text-[13px] text-[color:var(--detail-text,#364658)] border border-[color:var(--field-border-color,#DFE5ED)] rounded bg-[color:var(--page-background-color,#fff)] focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-[13px] text-[color:var(--detail-text,#364658)] mb-1.5">Building</label>
                  <select
                    value={draftFields['Building'] ?? selectedBuilding}
                    onChange={(e) => setDraft('Building', e.target.value)}
                    className="app-select w-full px-3 py-2 text-[13px] text-[color:var(--detail-text,#364658)] border border-[color:var(--field-border-color,#DFE5ED)] rounded bg-[color:var(--page-background-color,#fff)] focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)] focus:border-transparent"
                  >
                    {buildingOptions.map((o) => (
                      <option key={o.label} value={o.label}>{o.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] text-[color:var(--detail-text,#364658)] mb-1.5">Request Channel</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 size-2 rounded-full pointer-events-none z-10" style={{ backgroundColor: requestChannelOptions.find((o) => o.label === draftFields['Request Channel'])?.color || getCurrentRequestChannelColor() }} />
                    <select
                      value={draftFields['Request Channel'] ?? selectedRequestChannel}
                      onChange={(e) => setDraft('Request Channel', e.target.value)}
                      className="app-select w-full pl-7 pr-3 py-2 text-[13px] text-[color:var(--detail-text,#364658)] border border-[color:var(--field-border-color,#DFE5ED)] rounded bg-[color:var(--page-background-color,#fff)] focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)] focus:border-transparent"
                    >
                      {requestChannelOptions.map((o) => (
                        <option key={o.label} value={o.label}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                {demoCustomFields && (
                  <div className="col-span-2">
                    <label className="block text-[13px] text-[color:var(--detail-text,#364658)] mb-1.5">Description</label>
                    <textarea
                      value={draftFields['Description'] ?? descriptionValue}
                      onChange={(e) => setDraft('Description', e.target.value)}
                      placeholder="Description..."
                      className="w-full min-h-[84px] px-3 py-2 text-[13px] text-[color:var(--detail-text,#364658)] border border-[color:var(--field-border-color,#DFE5ED)] rounded bg-[color:var(--page-background-color,#fff)] resize-y focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)] focus:border-transparent placeholder:text-[color:var(--detail-text-faint,#9CA3AF)]"
                    />
                  </div>
                )}
              </div>

              {/* Grouped custom fields */}
              {demoCustomFields && (() => {
                const groups: { title: string; fields: typeof DEMO_CUSTOM_FORM_FIELDS }[] = [];
                for (const f of DEMO_CUSTOM_FORM_FIELDS) {
                  const last = groups[groups.length - 1];
                  if (!last || last.title !== (f.group || '')) groups.push({ title: f.group || '', fields: [f] });
                  else last.fields.push(f);
                }
                return groups.map((g) => (
                  <div key={g.title} className="mt-5 border-t border-[color:var(--detail-border-soft,#EEF1F4)] pt-4">
                    <div className="text-[14px] font-semibold uppercase tracking-[0.08em] text-[color:var(--page-text-color,#1E293B)] mb-3">{g.title}</div>
                    <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                      {g.fields.map((f) => (
                        <div key={f.label}>
                          <label className="block text-[13px] text-[color:var(--detail-text,#364658)] mb-1.5">{f.label}</label>
                          <div className="relative">
                            {f.color && (
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 size-2 rounded-full pointer-events-none z-10" style={{ backgroundColor: f.color }} />
                            )}
                            <input
                              type="text"
                              value={draftFields[f.label] ?? customVal(f.label, f.value)}
                              onChange={(e) => setDraft(f.label, e.target.value)}
                              className={`w-full ${f.color ? 'pl-7' : 'pl-3'} pr-3 py-2 text-[13px] text-[color:var(--detail-text,#364658)] border border-[color:var(--field-border-color,#DFE5ED)] rounded bg-[color:var(--page-background-color,#fff)] focus:outline-none focus:ring-2 focus:ring-[color:var(--focus-color,#3D8BD0)] focus:border-transparent`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ));
              })()}
            </div>

            {/* Sticky footer */}
            <div className="flex items-center justify-end gap-3 px-5 py-3 border-t border-[color:var(--detail-border,#E5E7EB)] flex-shrink-0 bg-[color:var(--page-background-color,#fff)]">
              <button
                onClick={applyExpandFields}
                className="px-4 py-1.5 bg-[color:var(--primary-button-bg,#3D8BD0)] [--on-fill:var(--primary-button-text,#fff)] text-[color:var(--on-fill,#fff)] text-[13px] font-medium rounded hover:bg-[color:var(--primary-button-hover-bg,#2C6B9F)] hover:[--on-fill:var(--primary-button-text,#fff)] transition-colors"
              >
                Update
              </button>
              <button
                onClick={() => setShowExpandFields(false)}
                className="px-4 py-1.5 border border-[color:var(--default-button-border,#DFE5ED)] text-[color:var(--default-button-text,#364658)] text-[13px] font-medium rounded hover:bg-[color:var(--detail-segment-active-bg,#F3F4F6)] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}