import { Icon, Image, List } from "@raycast/api";
import { useMemo } from "react";

import { useMyRepositories } from "../hooks/useRepositories";
import { useViewer } from "../hooks/useViewer";

export default function SearchRepositoryDropdown(props: { onFilterChange: (filter: string) => void }) {
  const viewer = useViewer();
  const { data: repositories } = useMyRepositories();

  // Derive the owners from the repositories the viewer can actually reach, so repositories owned by
  // organizations the viewer only collaborates with (and therefore never appear under
  // `viewer.organizations`) still get their own filter entry.
  const owners = useMemo(() => {
    const byLogin = new Map(repositories?.map((repository) => [repository.owner.login, repository.owner]) ?? []);
    if (viewer?.login) {
      byLogin.delete(viewer.login);
    }
    return [...byLogin.values()].sort((left, right) => left.login.localeCompare(right.login));
  }, [repositories, viewer?.login]);

  const myRepositoriesFilter = [
    ...(viewer?.login ? [`user:${viewer.login}`] : []),
    ...owners.map((owner) => `user:${owner.login}`),
  ].join(" ");

  return (
    <List.Dropdown tooltip="Filter Repositories" onChange={props.onFilterChange} storeValue>
      <List.Dropdown.Section>
        <List.Dropdown.Item title={"All Repositories"} value={""} />
        {myRepositoriesFilter ? <List.Dropdown.Item title={"My Repositories"} value={myRepositoriesFilter} /> : null}
      </List.Dropdown.Section>

      <List.Dropdown.Section>
        {viewer ? (
          <List.Dropdown.Item
            icon={{ source: viewer.avatarUrl ?? Icon.PersonCircle, mask: Image.Mask.Circle }}
            title={viewer.login}
            value={`user:${viewer.login}`}
          />
        ) : null}

        {owners.map((owner) => (
          <List.Dropdown.Item
            icon={{ source: owner.avatarUrl ?? Icon.PersonCircle, mask: Image.Mask.Circle }}
            key={owner.login}
            title={owner.login}
            value={`user:${owner.login}`}
          />
        ))}
      </List.Dropdown.Section>
    </List.Dropdown>
  );
}
