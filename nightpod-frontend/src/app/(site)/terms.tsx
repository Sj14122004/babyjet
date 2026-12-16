import { longDate, RichText } from '@/components/site/blocks';
import { TextLink } from '@/components/site/SiteLink';
import { Heading, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';

export default function Terms() {
  return (
    <SitePage title={(s) => s.pages.terms.title}>
      {({ pages: { terms } }) => (
        <Section narrow>
          <Heading level={1}>{terms.title}</Heading>
          {terms.updated ? <AppText muted>Last updated {longDate(terms.updated)}</AppText> : null}
          <RichText source={terms.body} />
          <TextLink href="/privacy">Read the privacy policy</TextLink>
        </Section>
      )}
    </SitePage>
  );
}
