import { View } from 'react-native';
import { FaqList } from '@/components/site/blocks';
import { LinkButton } from '@/components/site/SiteLink';
import { Heading, PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';
import { spacing } from '@/theme';

export default function Faqs() {
  return (
    <SitePage title={(s) => s.pages.faqs.title} description={(s) => s.pages.faqs.intro}>
      {({ pages: { faqs }, items: { faq } }) => {
        const topics = [...new Set(faq.map((f) => f.topic))];
        return (
          <Section narrow>
            <PageIntro title={faqs.title} intro={faqs.intro} />
            {topics.map((t) => (
              <View key={t} style={{ gap: spacing.md }}>
                {t || topics.length > 1 ? <Heading>{t || 'Other questions'}</Heading> : null}
                <FaqList faqs={faq.filter((f) => f.topic === t)} />
              </View>
            ))}
            {faq.length ? null : <AppText muted>No questions have been added yet.</AppText>}
            <LinkButton href="/contact" title="Send us a message" style={{ alignSelf: 'flex-start' }} />
          </Section>
        );
      }}
    </SitePage>
  );
}
