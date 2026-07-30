import { useCachedPromise } from "@raycast/utils";

import { getGitHubClient } from "../api/githubClient";
import { ExtendedRepositoryFieldsFragment, OrderDirection, RepositoryOrderField } from "../generated/graphql";

export function useMyRepositories() {
  const { github } = getGitHubClient();

  // `viewer.repositories` already spans every repository the viewer can reach — owned, collaborator
  // and organization-member — so it replaces the previous per-owner search fan-out, which missed
  // anything outside `user:@me` and the viewer's own organizations.
  return useCachedPromise(async () => {
    const result = await github.myLatestRepositories({
      numberOfItems: 100,
      orderByField: RepositoryOrderField.UpdatedAt,
      orderByDirection: OrderDirection.Desc,
    });

    const repositories = (result.viewer.repositories.nodes ?? []) as ExtendedRepositoryFieldsFragment[];
    return repositories.filter((repository) => !repository.isArchived);
  }, []);
}

export function useReleases(repository: ExtendedRepositoryFieldsFragment) {
  const { github } = getGitHubClient();

  const [owner, name] = repository.nameWithOwner.split("/");
  return useCachedPromise((owner, name) => github.repositoryReleases({ owner, name }), [owner, name]);
}
