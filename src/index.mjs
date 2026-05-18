import express from "express";
import fs from "fs";

const app = express();
const PORT = 3000;

const data = fs.readFileSync("./data/employee.json", "utf8");
const dataset = JSON.parse(data);
const employee = [...dataset.employee];

const getParamsId = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.send({ msg: "Invalid ID, Bad Request Detected" });
  }
  req.id = id;
  next();
};

const getEmpIndexById = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.send({ msg: "Invalid ID, Bad Request Detected" });
  }
  const EmpIndex = employee.findIndex((emp) => emp.id === id);
  if (EmpIndex === -1) {
    return res.status(404).send({ msg: "Unable to Find the Employee" });
  }
  req.id = id;
  req.EmpIndex = EmpIndex;
  next();
};

app.use(express.json());

app.get("/api/employee", (req, res) => {
  const {
    query: { filter, value, page, limit },
  } = req;
  let result = employee;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;

  if (filter && value && !isNaN(parseInt(page)) && !isNaN(parseInt(limit))) {
    result = result.filter((emp) =>
      emp[filter]?.toLowerCase().includes(value.toLowerCase())
    );

    const paginatedEmployees = result.slice(startIndex, endIndex);

    return res.send({
      page: pageNum,
      limit: limitNum,
      total: result.length,
      data: paginatedEmployees,
    });
  }

  if (filter && value) {
    result = result.filter((emp) => emp[filter].toLowerCase().includes(value));
    return res.send(result);
  }
  if (!isNaN(page) && !isNaN(limit)) {
    const paginatedEmployees = result.slice(startIndex, endIndex);
    return res.send({
      page: pageNum,
      limit: limitNum,
      total: result.length,
      data: paginatedEmployees,
    });
  }
  res.send(employee);
});

app.get("/api/employee/:id", getParamsId, (req, res) => {
  const id = req.id;
  const emp = employee.find((emp) => emp.id === id);
  if (emp) {
    return res.send(emp);
  }
  res.status(404).send({ msg: "Unable Find the Employee" });
});

app.post("/api/employee", (req, res) => {
  const { body } = req;
  const newEmployee = { id: employee[employee.length - 1].id + 1, ...body };
  employee.push(newEmployee);
  return res.status(201).send(newEmployee);
});

app.put("/api/employee/:id", getEmpIndexById, (req, res) => {
  const EmpIndex = req.EmpIndex;
  const id = req.id;
  const { body } = req;
  employee[EmpIndex] = { id: id, ...body };
  return res.status(200).send({ msg: "Employee Updated" });
});

app.patch("/api/employee/:id", getEmpIndexById, (req, res) => {
  const EmpIndex = req.EmpIndex;
  const { body } = req;
  employee[EmpIndex] = { ...employee[EmpIndex], ...body };
  return res.status(200).send({ msg: "Employee Updated" });
});

app.delete("/api/employee/:id", getEmpIndexById, (req, res) => {
  const EmpIndex = req.EmpIndex;
  employee.splice(EmpIndex, 1);

  return res.status(200).send({ msg: "Employee Deleted" });
});
// console.log(employee);
app.listen(PORT, () => {
  console.log("Server is Running on PORT " + PORT);
});
