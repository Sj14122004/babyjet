import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { longDate, RichText, Split } from '@/components/site/blocks';
import { ApplicationForm } from '@/components/site/forms';
import { LinkButton, TextLink } from '@/components/site/SiteLink';
import { PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';
import { spacing } from '@/theme';

export default function JobPage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return (
    <SitePage title={(s) => s.items.job.find((j) => j.slug === slug)?.title ?? 'Careers'} description={(s) => s.items.job.find((j) => j.slug === slug)?.summary ?? ''}>
      {({ items }) => {
        const job = items.job.find((j) => j.slug === slug);
        if (!job) {
          return (
            <Section>
              <PageIntro title="This opening is closed" intro="It may have been filled, or the last date to apply has passed." />
              <LinkButton href="/careers" title="See all openings" style={styles.start} />
            </Section>
          );
        }
        return (
          <Section>
            <TextLink href="/careers">All openings</TextLink>
            <PageIntro title={job.title} intro={job.summary} />
            <Split
              even
              left={
                <>
                  <View style={styles.facts}>
                    {[['Type', job.type], ['Location', job.location], ['Pay', job.pay], ['Apply by', job.closes ? longDate(job.closes) : '']]
                      .filter(([, value]) => value)
                      .map(([name, value]) => (
                        <View key={name}>
                          <AppText variant="small" muted>
                            {name}
                          </AppText>
                          <AppText variant="label">{value}</AppText>
                        </View>
                      ))}
                  </View>
                  <RichText source={job.body} />
                </>
              }
              right={<ApplicationForm key={job.id} job={job} />}
            />
          </Section>
        );
      }}
    </SitePage>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xxl, rowGap: spacing.md },
});
