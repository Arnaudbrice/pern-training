import { QueryTypes } from "sequelize";
import { sequelize } from "../db/index.js";

//! load models and register their associations
import "../models/associations.js";

// typescript type for PostgreSQL column metadata
type ColumnMetadata = {
  table_name: string;
  column_name: string;
  data_type: string;
  is_nullable: "YES" | "NO";
  column_default: string | null;
  character_maximum_length: number | null;
  numeric_precision: number | null;
  numeric_scale: number | null;
};

// typescript type for Sequelize model attribute metadata
type SequelizeAttributeMeta = {
  tableName: string;
  attributeName: string;
  columnName: string;
  sqlType: string;
  allowNull: boolean;
  defaultValue: unknown;
};

//  typescript type for audit issue
type AuditIssue = {
  kind:
    | "MISSING_TABLE"
    | "MISSING_COLUMN"
    | "EXTRA_COLUMN"
    | "NULLABILITY_MISMATCH";

  tableName: string;
  columnName?: string;
  expected?: boolean;
  actual?: boolean;
};

/****************************************
 *  Dynamically read Sequelize metadata from all models
 ****************************************/

//! get all registered models
const models = Object.values(sequelize.models);

function getSequelizeMetadata(): SequelizeAttributeMeta[] {
  const metadata: SequelizeAttributeMeta[] = [];

  for (const model of models) {
    // get table name
    const rawTableName = model.getTableName();
    const tableName =
      typeof rawTableName === "string" ? rawTableName : rawTableName.tableName;
    // get attributes of model
    const attributes = model.getAttributes();

    //  model.getAttributes() looks like:
    /* {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    field: "id"
  },
  createdAt: {//attributeName (sequelize camelcase convention)
    type: DataTypes.DATE,//sqlType
    allowNull: false,
    field: "created_at"//columnName (postgreSQL snakeCase convention)
  }
}
 */

    /* const obj = { foo: "bar", baz: 42 };
console.log(Object.entries(obj)); // [ ['foo', 'bar'], ['baz', 42] ] */

    for (const [attributeName, attribute] of Object.entries(attributes)) {
      metadata.push({
        tableName,
        attributeName,
        columnName: attribute.field ?? attributeName,
        // INTEGER, VARCHAR(255),DECIMAL(10,2),TEXT,TIMESTAMP WITH TIME ZONE
        sqlType: String(attribute.type),

        //! true if there is no primary key and no allowNull constraint
        allowNull: attribute.primaryKey ? false : (attribute.allowNull ?? true),
        defaultValue: attribute.defaultValue,
      });
    }
  }

  return metadata;
}

console.table(getSequelizeMetadata());

/****************************************
 *  Read postgreSQL metadata
 ****************************************/
async function getPostgresMetadata(): Promise<ColumnMetadata[]> {
  const columns = await sequelize.query<ColumnMetadata>(
    "SELECT table_name,column_name,data_type,is_nullable,column_default,character_maximum_length,numeric_precision,numeric_scale FROM information_schema.columns WHERE table_schema = 'public'",
    {
      //! ensures that Sequelize returns the result rows directly.
      type: QueryTypes.SELECT,
    },
  );

  return columns;
}

function compareSchemas(
  sequelizeMetadata: SequelizeAttributeMeta[],
  postgresMetadata: ColumnMetadata[],
): AuditIssue[] {
  const issues: AuditIssue[] = [];

  // PostgreSQL-Spalten nach Tabelle und Spaltenname indexieren.new Map([[tableName.columnName, column]])
  const postgresColumns = new Map(
    postgresMetadata.map((column) => [
      `${column.table_name}.${column.column_name}`,
      column,
    ]),
  );

  // TODO 1:
  // Eindeutige Tabellennamen beider Metadatenstrukturen sammeln.

  // TODO 2:
  // Fehlende Tabellen erkennen.
  // Jede fehlende Tabelle nur einmal melden.

  // TODO 3:
  // Über die Sequelize-Metadaten iterieren.
  // Fehlende Spalten erkennen.
  // Bereits als fehlend gemeldete Tabellen überspringen.

  // TODO 4:
  // NULLABILITY vergleichen.
  // PostgreSQL is_nullable ("YES" | "NO") in boolean umwandeln.

  // TODO 5:
  // Zusätzliche PostgreSQL-Spalten erkennen.
  // Dabei nur Tabellen berücksichtigen,
  // die durch unsere Sequelize-Models verwaltet werden.

  return issues;
}
