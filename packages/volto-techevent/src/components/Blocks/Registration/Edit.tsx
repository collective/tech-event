import React from 'react';
import { useIntl } from 'react-intl';
import SidebarPortal from '@plone/volto/components/manage/Sidebar/SidebarPortal';
import BlockDataForm from '@plone/volto/components/manage/Form/BlockDataForm';
import { withBlockExtensions } from '@plone/volto/helpers/Extensions';
import config from '@plone/volto/registry';
import type {
  BlockConfigBase,
  BlockEditProps,
  BlockSchemaProps,
} from '@plone/types';
import { registrationSchema } from './schema';
import RegistrationView from './View';

const Edit: React.FC<BlockEditProps> = (props) => {
  const {
    data,
    block,
    onChangeBlock,
    selected,
    blocksConfig = config.blocks.blocksConfig,
    blocksErrors,
    contentType,
    navRoot,
  } = props;
  // `@plone/types` declares `IntlShape` more narrowly than react-intl does.
  const intl = useIntl() as BlockSchemaProps['intl'];
  // Read the schema from the block configuration, so a customized
  // blockSchema applies to the sidebar as it does to @blocks-schema.
  const blockSchema: BlockConfigBase['blockSchema'] =
    blocksConfig?.[data['@type']]?.blockSchema ??
    (registrationSchema as BlockConfigBase['blockSchema']);
  const schema =
    typeof blockSchema === 'function'
      ? blockSchema({ ...props, intl })
      : blockSchema;
  return (
    <>
      <RegistrationView {...props} isEditMode />
      <SidebarPortal selected={selected}>
        <BlockDataForm
          schema={schema}
          title={schema.title}
          onChangeField={(id: string, value: unknown) => {
            onChangeBlock(block, { ...data, [id]: value });
          }}
          onChangeBlock={onChangeBlock}
          formData={data}
          block={block}
          blocksConfig={blocksConfig}
          navRoot={navRoot}
          contentType={contentType}
          errors={blocksErrors}
        />
      </SidebarPortal>
    </>
  );
};

export default withBlockExtensions(Edit);
