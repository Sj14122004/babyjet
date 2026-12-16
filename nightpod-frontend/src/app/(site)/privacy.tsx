import { longDate, RichText } from '@/components/site/blocks';
import { TextLink } from '@/components/site/SiteLink';
import { Heading, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';

export default function Privacy() {
  return (
    <SitePage title={(s) => s.pages.privacy.title}>
      {({ pages: { privacy } }) => (
        <Section narrow>
          <Heading level={1}>{privacy.title}</Heading>
          {privacy.updated ? <AppText muted>Last updated {longDate(privacy.updated)}</AppText> : null}
          <RichText source={privacy.body} />
          <TextLink href="/terms">Read the terms of service</TextLink>
        </Section>
      )}
    </SitePage>
  );
}
