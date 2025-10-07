import {
  Resolver,
  Query,
  Mutation,
  Arg,
  ObjectType,
  Field,
  ID,
} from "type-graphql";

@ObjectType()
class SampleItem {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  description!: string;

  constructor(id: string, name: string, description: string) {
    this.id = id;
    this.name = name;
    this.description = description;
  }
}

@Resolver()
export class SampleResolver {
  private items: SampleItem[] = [
    new SampleItem("1", "Sample Item 1", "This is the first sample"),
    new SampleItem("2", "Sample Item 2", "This is the second sample"),
  ];

  @Query(() => String)
  hello(): string {
    return "Hello from GraphQL!";
  }

  @Query(() => [SampleItem])
  getItems(): SampleItem[] {
    return this.items;
  }

  @Query(() => SampleItem, { nullable: true })
  getItem(@Arg("id", () => String) id: string): SampleItem | undefined {
    return this.items.find((item) => item.id === id);
  }

  @Mutation(() => SampleItem)
  addItem(
    @Arg("name", () => String) name: string,
    @Arg("description", () => String) description: string,
  ): SampleItem {
    const newItem = new SampleItem(
      String(this.items.length + 1),
      name,
      description,
    );
    this.items.push(newItem);
    return newItem;
  }
}
