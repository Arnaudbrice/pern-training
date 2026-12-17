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
  // TODO 1:  SQL-Abfrage definieren
  // TODO 2: Abfrage mit sequelize.query ausführen
  // TODO 3: Ergebnis zurückgeben
}
